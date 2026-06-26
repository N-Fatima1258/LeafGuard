const AdminPayment = require('../models/AdminPayment');
const Payment = require('../models/Payment');

// Get admin payment details
const getAdminPayments = async (req, res) => {
  try {
    let adminPayments = await AdminPayment.findOne();
    if (!adminPayments) {
      adminPayments = new AdminPayment({
        bank: { accountHolderName: 'LeafGuard Platform', bankName: '', accountNumberEnc: '', ibanEnc: '' }
      });
      await adminPayments.save();
    }
    res.json({ success: true, payments: adminPayments.getSafeDetails() });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Update admin bank payment details
const updateAdminPayment = async (req, res) => {
  try {
    const { paymentDetails } = req.body;
    if (!paymentDetails || !paymentDetails.accountHolderName || !paymentDetails.bankName || !paymentDetails.accountNumber) {
      return res.status(400).json({ success: false, error: 'Missing bank details' });
    }

    let adminPayments = await AdminPayment.findOne();
    if (!adminPayments) adminPayments = new AdminPayment();

    const encrypt = AdminPayment.schema.statics.encrypt;
    adminPayments.bank = {
      accountHolderName: paymentDetails.accountHolderName,
      bankName: paymentDetails.bankName,
      accountNumberEnc: encrypt(paymentDetails.accountNumber),
      ibanEnc: paymentDetails.iban ? encrypt(paymentDetails.iban) : ''
    };
    await adminPayments.save();

    res.json({ success: true, message: 'Bank payment details updated successfully', payments: adminPayments.getSafeDetails() });
  } catch (err) {
    console.error('Update admin payment error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
};

// GET /api/admin/received-payments — full ledger with transfer + verification status
const getReceivedPayments = async (req, res) => {
  try {
    const payments = await Payment.find({
      status: { $in: ['completed', 'transferred_to_expert', 'verified_by_expert'] }
    })
      .populate('userId', 'name email')
      .populate('expertId', 'name email paymentConnected')
      .sort({ createdAt: -1 })
      .lean();

    const totalCollected    = payments.reduce((s, p) => s + (p.amount || 0), 0);
    const totalPlatformFee  = payments.reduce((s, p) => s + (p.platformFee || 0), 0);
    const totalToExperts    = payments.reduce((s, p) => s + (p.expertAmount || 0), 0);
    const heldInAdmin       = payments.filter(p => p.heldInAdminAccount).reduce((s, p) => s + (p.expertAmount || 0), 0);
    const releasedToExperts = payments.filter(p => p.transferredToExpert).reduce((s, p) => s + (p.expertAmount || 0), 0);

    const list = payments.map(p => ({
      _id: p._id,
      userName:   p.userId?.name || 'Unknown',
      userEmail:  p.userId?.email || '',
      expertName: p.expertId?.name || 'Unknown',
      expertConnected: p.expertId?.paymentConnected || false,
      plan: p.plan,
      amount: p.amount,
      platformFee: p.platformFee,
      expertAmount: p.expertAmount,
      heldInAdminAccount: p.heldInAdminAccount,
      transferredToExpert: p.transferredToExpert,
      expertVerified: p.expertVerified || false,
      status: p.status,
      transactionReference: p.transactionReference,
      createdAt: p.createdAt
    }));

    res.json({
      success: true,
      summary: { count: payments.length, totalCollected, totalPlatformFee, totalToExperts, heldInAdmin, releasedToExperts },
      payments: list
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

module.exports = { getAdminPayments, updateAdminPayment, getReceivedPayments };