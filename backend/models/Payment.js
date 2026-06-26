const mongoose = require('mongoose');
const crypto = require('crypto');

const ALGO = 'aes-256-cbc';
const getKey = () => {
  const k = process.env.ENCRYPTION_KEY || 'leafguard_default_key_32chars!!';
  return Buffer.from(k.padEnd(32).slice(0, 32));
};

const encrypt = (text) => {
  if (!text) return '';
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGO, getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
};

const decrypt = (text) => {
  if (!text) return '';
  try {
    const [ivHex, encHex] = text.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const enc = Buffer.from(encHex, 'hex');
    const decipher = crypto.createDecipheriv(ALGO, getKey(), iv);
    return Buffer.concat([decipher.update(enc), decipher.final()]).toString('utf8');
  } catch {
    return '';
  }
};

const PLANS = {
  basic:   { label: 'Basic (25 messages)',   price: 1000,  messageLimit: 25, durationDays: null },
  weekly:  { label: 'Weekly (unlimited)',    price: 1500,  messageLimit: 0,  durationDays: 7   },
  monthly: { label: 'Monthly (unlimited)',   price: 4000,  messageLimit: 0,  durationDays: 30  },
  yearly:  { label: 'Yearly (unlimited)',    price: 30000, messageLimit: 0,  durationDays: 365 },
};

// Platform takes 10% of every payment
const PLATFORM_FEE_PCT = 10;

const paymentSchema = new mongoose.Schema({
  consultationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Consultation', required: true },
  userId:         { type: mongoose.Schema.Types.ObjectId, ref: 'User',         required: true },
  expertId:       { type: mongoose.Schema.Types.ObjectId, ref: 'Expert',       required: true },
  amount:         { type: Number, required: true },
  platformFee:    { type: Number, default: 0 },   // computed (10% of amount)
  expertAmount:   { type: Number },               // amount - platformFee
  plan: {
    type: String,
    enum: ['none', 'basic', 'weekly', 'monthly', 'yearly'],
    default: 'none'
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'test'],
    required: true
  },
  paymentDetails: {
    cardHolderName: { type: String, default: '' },
    cardLast4:      { type: String, default: '' },
    bankName:       { type: String, default: '' },
    safepayTracker: { type: String, default: '' },
    transactionId:  { type: String, default: '' }
  },
  paymentProof:           { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'refunded', 'verified_by_expert', 'transferred_to_expert'],
    default: 'pending'
  },
  heldInAdminAccount:     { type: Boolean, default: true },
  transferredToExpert:    { type: Boolean, default: false },
  transferDate:           { type: Date },
  expertVerified:         { type: Boolean, default: false },
  expertVerificationDate: { type: Date },
  transactionReference:   { type: String, unique: true, sparse: true },
  failureReason:          { type: String, default: '' },
  isTestPayment:          { type: Boolean, default: false }
}, { timestamps: true });

// ── Performance indexes ──────────────────────────────────────────────────────
paymentSchema.index({ consultationId: 1 });
paymentSchema.index({ expertId: 1 });
paymentSchema.index({ userId: 1 });
paymentSchema.index({ status: 1 });

// ── Pre-save hook (async, no next — safe on all Mongoose versions) ───────────
paymentSchema.pre('save', async function () {
  if (!this.transactionReference) {
    this.transactionReference = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  }
  if (this.isNew) {
    this.platformFee  = Math.round(this.amount * PLATFORM_FEE_PCT / 100); // 1000 -> 100
    this.expertAmount = this.amount - this.platformFee;                   // 1000 -> 900
  }
});

// ── Static helpers ───────────────────────────────────────────────────────────
paymentSchema.statics.encrypt = encrypt;
paymentSchema.statics.decrypt = decrypt;
paymentSchema.statics.PLANS   = PLANS;
paymentSchema.statics.PLATFORM_FEE_PCT = PLATFORM_FEE_PCT;

// ── Instance helper ──────────────────────────────────────────────────────────
paymentSchema.methods.safeDetails = function () {
  const d = this.paymentDetails;
  return {
    cardHolderName: d.cardHolderName || '',
    cardLast4:      d.cardLast4 || '',
    bankName:       d.bankName || '',
    transactionId:  d.transactionId || '',
    safepayTracker: d.safepayTracker || ''
  };
};

module.exports = mongoose.model('Payment', paymentSchema);