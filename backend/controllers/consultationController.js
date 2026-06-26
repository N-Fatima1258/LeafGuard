const Consultation = require('../models/Consultation');
const Payment = require('../models/Payment');
const Expert = require('../models/Expert');
const User = require('../models/user');
const { cacheGet, cacheSet } = require('../utils/cache');
const { createNotification } = require('./notificationController');

const getPlans = () => ({
  basic:   { label: 'Basic (25 messages)',  price: 1000,  messageLimit: 25, durationDays: null },
  weekly:  { label: 'Weekly (unlimited)',   price: 1500,  messageLimit: 0,  durationDays: 7   },
  monthly: { label: 'Monthly (unlimited)',  price: 4000,  messageLimit: 0,  durationDays: 30  },
  yearly:  { label: 'Yearly (unlimited)',   price: 30000, messageLimit: 0,  durationDays: 365 },
});

function getMessagePermission(consultation, isUser) {
  if (!isUser) return { allowed: true };
  const plans = getPlans();
  const userMsgCount = consultation.messages.filter(m => m.senderType === 'user').length;
  if (userMsgCount < 5 && !consultation.isPaid) {
    return { allowed: true, freeRemaining: 5 - userMsgCount };
  }
  if (consultation.hasPlanActive()) {
    const plan = plans[consultation.activePlan];
    const limit = plan?.messageLimit || 0;
    if (limit === 0) return { allowed: true, planActive: true };
    const remaining = limit - consultation.planMessagesUsed;
    if (remaining > 0) return { allowed: true, planActive: true, remaining };
    return { allowed: false, reason: 'plan_limit', requiresPayment: true };
  }
  return { allowed: false, reason: 'payment_required', requiresPayment: true };
}

const getApprovedExperts = async (req, res) => {
  try {
    const cached = cacheGet('approved_experts');
    if (cached) return res.json({ success: true, experts: cached });
    const experts = await Expert.find({ status: 'approved' })
      .select('name email specialization expertise yearsExperience bio profilePic education experienceList')
      .sort({ createdAt: -1 })
      .lean();
    cacheSet('approved_experts', experts);
    res.json({ success: true, experts });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const getOrCreateConsultation = async (req, res) => {
  try {
    const userId = req.user.id;
    const { expertId } = req.params;

    let consultation = await Consultation.findOne({
      userId, expertId, status: { $in: ['active', 'pending_payment'] }
    })
      .populate('expertId', 'name profilePic specialization expertise')
      .populate('userId', 'name profilePic');

    if (!consultation) {
      consultation = new Consultation({ userId, expertId, status: 'active', freeMessagesUsed: 0 });
      await consultation.save();
      consultation = await Consultation.findById(consultation._id)
        .populate('expertId', 'name profilePic specialization expertise')
        .populate('userId', 'name profilePic');
    }

    if (consultation.activePlan !== 'none' && consultation.planExpiresAt && consultation.planExpiresAt < new Date()) {
      consultation.activePlan       = 'none';
      consultation.planExpiresAt    = null;
      consultation.planMessagesUsed = 0;
      consultation.planMessageLimit = 0;
      await consultation.save();
    }

    const userMsgCount  = consultation.messages.filter(m => m.senderType === 'user').length;
    const freeRemaining = consultation.isPaid ? null : Math.max(0, 5 - userMsgCount);

    res.json({
      success: true,
      consultation,
      freeRemaining,
      activePlan:       consultation.activePlan,
      planExpiresAt:    consultation.planExpiresAt,
      planMessagesUsed: consultation.planMessagesUsed,
      planMessageLimit: consultation.planMessageLimit,
      availablePlans:   getPlans()
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const sendMessage = async (req, res) => {
  try {
    const userId = req.user.id;
    const { consultationId } = req.params;
    const { content } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({ success: false, error: 'Message content is required' });
    }

    const [consultation, expertProfile] = await Promise.all([
      Consultation.findById(consultationId),
      Expert.findOne({ userId }).select('_id').lean()
    ]);
    if (!consultation) return res.status(404).json({ success: false, error: 'Consultation not found' });

    const isUser   = consultation.userId.toString() === userId;
    const isExpert = expertProfile && expertProfile._id.toString() === consultation.expertId.toString();
    if (!isUser && !isExpert) return res.status(403).json({ success: false, error: 'Unauthorized access' });

    if (isUser) {
      const perm = getMessagePermission(consultation, true);
      if (!perm.allowed) {
        consultation.status = 'pending_payment';
        await consultation.save();
        return res.status(402).json({
          success: false,
          error: perm.reason === 'plan_limit' ? 'Plan limit reached' : 'Payment required',
          requiresPayment: true,
          availablePlans: getPlans()
        });
      }
    }

    consultation.messages.push({
      senderId: userId,
      senderType: isUser ? 'user' : 'expert',
      content: content.trim(),
      timestamp: new Date(),
      isRead: false
    });
    consultation.lastMessageAt = new Date();

    if (isUser) {
      if (!consultation.isPaid) consultation.freeMessagesUsed += 1;
      if (consultation.activePlan !== 'none') consultation.planMessagesUsed += 1;
      if (consultation.status === 'pending_payment') consultation.status = 'active';
    }

    await consultation.save();

    try {
      if (isUser) {
        const [expertDoc, patientDoc] = await Promise.all([
          Expert.findById(consultation.expertId).select('userId name').lean(),
          User.findById(userId).select('name').lean()
        ]);
        const patientName = patientDoc?.name || 'A patient';
        if (expertDoc) {
          await createNotification({
            recipientId: expertDoc.userId, recipientRole: 'expert', type: 'message',
            title: 'New Message', message: `New message from ${patientName}.`,
            link: '/expert-dashboard/queries', relatedId: consultation._id
          });
        }
      } else {
        const expertDoc = await Expert.findById(consultation.expertId).select('name').lean();
        const expertName = expertDoc?.name || 'Your expert';
        await createNotification({
          recipientId: consultation.userId, recipientRole: 'user', type: 'message',
          title: 'Expert Replied', message: `${expertName} sent you a reply.`,
          link: '/user-dashboard/experts', relatedId: consultation._id
        });
      }
    } catch (notifErr) {
      console.error('Failed to create message notification:', notifErr.message);
    }

    const updated = await Consultation.findById(consultationId)
      .populate('expertId', 'name profilePic specialization expertise')
      .populate('userId', 'name profilePic');

    const userMsgCount  = updated.messages.filter(m => m.senderType === 'user').length;
    const freeRemaining = updated.isPaid ? null : Math.max(0, 5 - userMsgCount);

    res.json({ success: true, consultation: updated, freeRemaining, activePlan: updated.activePlan });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const getUserConsultations = async (req, res) => {
  try {
    const consultations = await Consultation.find({ userId: req.user.id })
      .populate('expertId', 'name profilePic specialization expertise')
      .sort({ lastMessageAt: -1 });
    res.json({ success: true, consultations });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const getExpertConsultations = async (req, res) => {
  try {
    const expert = await Expert.findOne({ userId: req.user.id }).select('_id').lean();
    if (!expert) return res.status(404).json({ success: false, error: 'Expert profile not found' });
    const consultations = await Consultation.find({ expertId: expert._id })
      .populate('userId', 'name profilePic email')
      .sort({ lastMessageAt: -1 });
    res.json({ success: true, consultations, expertUserId: req.user.id });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const markMessagesAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    const consultation = await Consultation.findById(req.params.consultationId);
    if (!consultation) return res.status(404).json({ success: false, error: 'Not found' });
    consultation.messages.forEach(msg => { if (msg.senderId.toString() !== userId) msg.isRead = true; });
    await consultation.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Shared: activate plan + route money (held in admin, released to expert minus 10% if connected)
async function activatePlan(consultation, planDef, plan, payment) {
  consultation.isPaid           = true;
  consultation.paymentAmount    = planDef.price;
  consultation.activePlan       = plan;
  consultation.planMessagesUsed = 0;
  consultation.planMessageLimit = planDef.messageLimit || 0;
  consultation.planExpiresAt    = planDef.durationDays
    ? new Date(Date.now() + planDef.durationDays * 86400000)
    : null;
  consultation.status = 'active';
  await consultation.save();

  const expert = await Expert.findById(payment.expertId);
  if (expert) {
    expert.totalEarnings = (expert.totalEarnings || 0) + (payment.expertAmount || 0);
    if (expert.paymentConnected) {
      expert.withdrawableBalance = (expert.withdrawableBalance || 0) + (payment.expertAmount || 0);
      payment.heldInAdminAccount  = false;
      payment.transferredToExpert = true;
      payment.transferDate        = new Date();
      payment.status              = 'transferred_to_expert';
      await payment.save();
    } else {
      expert.pendingBalance = (expert.pendingBalance || 0) + (payment.expertAmount || 0);
    }
    await expert.save();
  }
}

// POST /consultation/:consultationId/payment
const processPayment = async (req, res) => {
  console.log('========== PAYMENT REQUEST ==========');
  console.log('Body:', JSON.stringify(req.body, null, 2));
  try {
    const userId = req.user.id;
    const { consultationId } = req.params;
    const { plan, paymentDetails, isTestPayment } = req.body;

    const plans = getPlans();
    if (!plan || !plans[plan]) return res.status(400).json({ success: false, error: 'Invalid plan' });

    const consultation = await Consultation.findById(consultationId).populate('expertId');
    if (!consultation || consultation.userId.toString() !== userId) {
      return res.status(403).json({ success: false, error: 'Unauthorized' });
    }

    const planDef = plans[plan];
    const isTest  = !!isTestPayment;

    // Card details (store only last 4 — never the full PAN)
    const details = {};
    if (paymentDetails) {
      if (paymentDetails.cardHolderName) details.cardHolderName = paymentDetails.cardHolderName;
      if (paymentDetails.bankName)       details.bankName = paymentDetails.bankName;
      if (paymentDetails.cardNumber) {
        const digits = String(paymentDetails.cardNumber).replace(/\D/g, '');
        details.cardLast4 = digits.slice(-4);
      }
    }

    const payment = new Payment({
      consultationId: consultation._id,
      userId,
      expertId:       consultation.expertId._id,
      amount:         planDef.price,
      plan,
      paymentMethod:  isTest ? 'test' : 'card',
      paymentDetails: details,
      status:         'completed',
      isTestPayment:  isTest,
      heldInAdminAccount:  true,
      transferredToExpert: false
    });
    await payment.save();

    await activatePlan(consultation, planDef, plan, payment);

    return res.json({
      success: true,
      message: 'Payment completed',
      activePlan: consultation.activePlan,
      planExpiresAt: consultation.planExpiresAt,
      planMessagesUsed: consultation.planMessagesUsed
    });
  } catch (err) {
    console.error('========== PAYMENT ERROR ==========');
    console.error(err.stack);
    res.status(500).json({ success: false, error: err.message });
  }
};

const getExpertPayments = async (req, res) => {
  try {
    const expert = await Expert.findOne({ userId: req.user.id }).select('_id').lean();
    if (!expert) return res.status(404).json({ success: false, error: 'Expert not found' });
    const payments = await Payment.find({ expertId: expert._id })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
    const safe = payments.map(p => ({ ...p.toObject(), safeDetails: p.safeDetails() }));
    res.json({ success: true, payments: safe });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const verifyPaymentByExpert = async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { verified }  = req.body;
    const expert = await Expert.findOne({ userId: req.user.id }).select('_id').lean();
    if (!expert) return res.status(404).json({ success: false, error: 'Expert not found' });
    const payment = await Payment.findById(paymentId);
    if (!payment || payment.expertId.toString() !== expert._id.toString()) {
      return res.status(403).json({ success: false, error: 'Unauthorized' });
    }
    payment.expertVerified         = verified;
    payment.expertVerificationDate = new Date();
    payment.status                 = verified ? 'verified_by_expert' : 'failed';
    if (!verified) payment.failureReason = 'Rejected by expert';
    await payment.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const checkPaymentStatus = async (req, res) => {
  try {
    const payment = await Payment.findOne({ transactionReference: req.params.transactionReference })
      .select('status').lean();
    res.json({ success: true, status: payment?.status || 'not_found' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const getAvailablePlans = (req, res) => res.json({ success: true, plans: getPlans() });
// GET /api/consultations/user/unread
// For the logged-in user: how many unread expert messages exist per expert.
// Returns { success, unread: { <expertId>: count }, total }
const getUnreadByExpert = async (req, res) => {
  try {
    const userId = req.user.id;
    const consultations = await Consultation.find({ userId })
      .select('expertId messages.senderType messages.isRead')
      .lean();

    const unread = {};
    let total = 0;
    for (const c of consultations) {
      const count = (c.messages || []).filter(
        m => m.senderType === 'expert' && !m.isRead
      ).length;
      if (count > 0) {
        unread[c.expertId.toString()] = count;
        total += count;
      }
    }

    res.json({ success: true, unread, total });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
module.exports = {
  getApprovedExperts,
  getOrCreateConsultation,
  sendMessage,
  getUserConsultations,
  getExpertConsultations,
  markMessagesAsRead,
  processPayment,
  checkPaymentStatus,
  getExpertPayments,
  verifyPaymentByExpert,
  getAvailablePlans,
  getUnreadByExpert
};