const Expert = require('../models/Expert');
const RejectedExpert = require('../models/RejectedExpert');
const Payment = require('../models/Payment');
const User = require('../models/user');
const nodemailer = require('nodemailer');
const { approvalEmail, rejectionEmail } = require('../utils/emailTemplates');

const createTransporter = () => nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

const sendEmail = async (to, subject, html) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) throw new Error('EMAIL_USER or EMAIL_PASS not set');
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: `"LeafGuard Platform" <${process.env.EMAIL_USER}>`,
      to, subject, html,
    });
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(`Email sending failed to ${to}:`, error.message);
    throw error;
  }
};

const generateExpertCredentials = (name, cnic) => {
  const cleanName = (name || 'expert').toLowerCase().replace(/\s+/g, '').replace(/[^a-z]/g, '');
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return {
    expertId: `${cleanName}-${randomNum}/leafguard`,
    expertPassword: cnic,
  };
};

const getAllExperts = async (req, res) => {
  try {
    const experts = await Expert.find({ status: { $in: ['pending', 'approved'] } }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, experts });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const getRejectedExperts = async (req, res) => {
  try {
    const rejected = await RejectedExpert.find().sort({ rejectedAt: -1 }).lean();
    res.json({ success: true, experts: rejected });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const getExpertById = async (req, res) => {
  try {
    const expert = await Expert.findById(req.params.id).lean();
    if (!expert) return res.status(404).json({ success: false, error: 'Expert not found' });
    res.json({ success: true, expert });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const approveExpert = async (req, res) => {
  try {
    const expert = await Expert.findById(req.params.id);
    if (!expert) return res.status(404).json({ success: false, error: 'Expert not found' });
    if (expert.status !== 'pending') return res.status(400).json({ success: false, error: 'Decision already made for this expert' });

    const { expertId, expertPassword } = generateExpertCredentials(expert.name, expert.cnic);

    const updatedExpert = await Expert.findByIdAndUpdate(
      req.params.id,
      { $set: { status: 'approved', isVerified: true, expertId, expertPassword } },
      { new: true }
    );

    try {
      await sendEmail(updatedExpert.email, 'Congratulations! You are approved as a LeafGuard Expert', approvalEmail(updatedExpert, expertId, expertPassword));
      res.json({ success: true, message: 'Expert approved and email sent!', expertId, emailSent: true });
    } catch (emailErr) {
      res.json({ success: true, message: `Expert approved but email failed: ${emailErr.message}`, expertId, emailSent: false });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const rejectExpert = async (req, res) => {
  try {
    const expert = await Expert.findById(req.params.id);
    if (!expert) return res.status(404).json({ success: false, error: 'Expert not found' });
    if (expert.status !== 'pending') return res.status(400).json({ success: false, error: 'Decision already made for this expert' });

    // Move to RejectedExpert collection
    const alreadyRejected = await RejectedExpert.findOne({ cnic: expert.cnic });
    if (!alreadyRejected) {
      await RejectedExpert.create({
        originalId: expert._id,
        userId: expert.userId,
        name: expert.name,
        email: expert.email,
        cnic: expert.cnic,
        specialization: expert.specialization,
        expertise: expert.expertise,
        yearsExperience: expert.yearsExperience,
        socialLink: expert.socialLink,
        bio: expert.bio,
        profilePic: expert.profilePic,
        education: expert.education,
        experienceList: expert.experienceList,
        rejectedAt: new Date(),
      });
    }

    // Remove from Expert collection entirely
    await Expert.findByIdAndDelete(req.params.id);

    try {
      await sendEmail(expert.email, 'LeafGuard Expert Application Update', rejectionEmail(expert));
      res.json({ success: true, message: 'Expert rejected, moved to rejected table, and email sent', emailSent: true });
    } catch (emailErr) {
      res.json({ success: true, message: `Expert rejected but email failed: ${emailErr.message}`, emailSent: false });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ── Payment functions (unchanged) ──────────────────────────────────────────
const getExpertPaymentStatus = async (req, res) => {
  try {
    const expert = await Expert.findOne({ userId: req.user.id });
    if (!expert) return res.status(404).json({ success: false, error: 'Expert not found' });
    res.json({
      success: true,
      status: {
        paymentConnected: expert.paymentConnected || false,
        paymentMethod: expert.paymentMethod || '',
        totalEarnings: expert.totalEarnings || 0,
        pendingBalance: expert.pendingBalance || 0,
        withdrawableBalance: expert.withdrawableBalance || 0,
        safePaymentDetails: expert.getSafePaymentDetails ? expert.getSafePaymentDetails() : null
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const connectPaymentMethod = async (req, res) => {
  try {
    const { paymentMethod, paymentDetails } = req.body;
    if (!paymentMethod || !['bank', 'easypaisa', 'jazzcash'].includes(paymentMethod)) {
      return res.status(400).json({ success: false, error: 'Invalid payment method' });
    }
    const expert = await Expert.findOne({ userId: req.user.id });
    if (!expert) return res.status(404).json({ success: false, error: 'Expert not found' });

    const encrypt = Expert.schema.statics.encrypt;
    const encryptedDetails = {};

    if (paymentMethod === 'bank') {
      if (!paymentDetails.accountHolderName || !paymentDetails.bankName || !paymentDetails.accountNumber) {
        return res.status(400).json({ success: false, error: 'Missing bank details' });
      }
      encryptedDetails.accountHolderName = paymentDetails.accountHolderName;
      encryptedDetails.bankName = paymentDetails.bankName;
      encryptedDetails.accountNumberEnc = encrypt(paymentDetails.accountNumber);
      if (paymentDetails.iban) encryptedDetails.ibanEnc = encrypt(paymentDetails.iban);
    } else {
      if (!paymentDetails.accountHolderName || !paymentDetails.mobileNumber) {
        return res.status(400).json({ success: false, error: 'Missing mobile wallet details' });
      }
      encryptedDetails.accountHolderName = paymentDetails.accountHolderName;
      encryptedDetails.mobileNumberEnc = encrypt(paymentDetails.mobileNumber);
    }
    expert.paymentConnected = true;
    expert.paymentMethod = paymentMethod;
    expert.paymentDetails = encryptedDetails;

    // Sweep all held payments for this expert into withdrawableBalance
    const heldPayments = await Payment.find({
      expertId: expert._id,
      heldInAdminAccount: true,
      transferredToExpert: false,
      status: { $in: ['completed', 'verified_by_expert'] }
    });
    const sweepAmount = heldPayments.reduce((sum, p) => sum + (p.expertAmount || 0), 0);

    expert.withdrawableBalance = (expert.withdrawableBalance || 0) + sweepAmount;
    expert.pendingBalance = Math.max(0, (expert.pendingBalance || 0) - sweepAmount);
    await expert.save();

    await Payment.updateMany(
      { _id: { $in: heldPayments.map(p => p._id) } },
      { $set: { heldInAdminAccount: false, transferredToExpert: true, transferDate: new Date(), status: 'transferred_to_expert' } }
    );

    res.json({ success: true, message: 'Payment method connected successfully', transferredAmount: sweepAmount });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const updatePaymentMethod = async (req, res) => {
  try {
    const { paymentMethod, paymentDetails } = req.body;
    const expert = await Expert.findOne({ userId: req.user.id });
    if (!expert) return res.status(404).json({ success: false, error: 'Expert not found' });
    if (!expert.paymentConnected) return res.status(400).json({ success: false, error: 'No payment method connected yet' });

    const encrypt = Expert.schema.statics.encrypt;
    const encryptedDetails = {};

    if (paymentMethod === 'bank') {
      if (!paymentDetails.accountHolderName || !paymentDetails.bankName || !paymentDetails.accountNumber) {
        return res.status(400).json({ success: false, error: 'Missing bank details' });
      }
      encryptedDetails.accountHolderName = paymentDetails.accountHolderName;
      encryptedDetails.bankName = paymentDetails.bankName;
      encryptedDetails.accountNumberEnc = encrypt(paymentDetails.accountNumber);
      if (paymentDetails.iban) encryptedDetails.ibanEnc = encrypt(paymentDetails.iban);
    } else {
      if (!paymentDetails.accountHolderName || !paymentDetails.mobileNumber) {
        return res.status(400).json({ success: false, error: 'Missing mobile wallet details' });
      }
      encryptedDetails.accountHolderName = paymentDetails.accountHolderName;
      encryptedDetails.mobileNumberEnc = encrypt(paymentDetails.mobileNumber);
    }

    expert.paymentMethod = paymentMethod;
    expert.paymentDetails = encryptedDetails;
    await expert.save();
    res.json({ success: true, message: 'Payment method updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const disconnectPaymentMethod = async (req, res) => {
  try {
    const expert = await Expert.findOne({ userId: req.user.id });
    if (!expert) return res.status(404).json({ success: false, error: 'Expert not found' });
    if (!expert.paymentConnected) return res.status(400).json({ success: false, error: 'No payment method connected' });

    expert.pendingBalance = (expert.pendingBalance || 0) + (expert.withdrawableBalance || 0);
    expert.withdrawableBalance = 0;
    expert.paymentConnected = false;
    expert.paymentMethod = '';
    expert.paymentDetails = { accountHolderName: '', bankName: '', accountNumberEnc: '', ibanEnc: '', mobileNumberEnc: '' };
    await expert.save();
    res.json({ success: true, message: 'Payment method disconnected' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

module.exports = {
  getAllExperts, getRejectedExperts, getExpertById, approveExpert, rejectExpert,
  getExpertPaymentStatus, connectPaymentMethod, updatePaymentMethod, disconnectPaymentMethod
};