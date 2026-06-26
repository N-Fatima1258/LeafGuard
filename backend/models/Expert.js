const mongoose = require('mongoose');
const crypto = require('crypto');

// Encryption helpers (same as Payment model)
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

const expertSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String },
  email: { type: String },
  cnic: { type: String, unique: true, sparse: true },
  specialization: { type: String },
  expertise: { type: String },
  yearsExperience: { type: String },
  socialLink: { type: String },
  bio: { type: String },
  profilePic: { type: String, default: '' },
  education: [
    {
      degree: { type: String },
      institute: { type: String },
      docBase64: { type: String, default: '' },
      docName: { type: String, default: '' },
    }
  ],
  experienceList: [
    {
      title: { type: String },
      company: { type: String },
      docBase64: { type: String, default: '' },
      docName: { type: String, default: '' },
    }
  ],
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  }, 
  expertId: { type: String, sparse: true, unique: true },
  expertPassword: { type: String, default: '' },
  isVerified: { type: Boolean, default: false },

  // ── Payment Account Details ──────────────────────────────────────────
  paymentConnected: {
    type: Boolean,
    default: false
  },
  paymentMethod: {
    type: String,
    enum: ['bank', 'easypaisa', 'jazzcash', ''],
    default: ''
  },
  // Encrypted bank/payment details
  paymentDetails: {
    // Bank transfer
    accountHolderName: { type: String, default: '' },
    bankName: { type: String, default: '' },
    accountNumberEnc: { type: String, default: '' },
    ibanEnc: { type: String, default: '' },
    
    // Mobile wallets
    mobileNumberEnc: { type: String, default: '' },
  },
  
  // Earnings tracking
  totalEarnings: { type: Number, default: 0 },
  pendingBalance: { type: Number, default: 0 }, // Held in admin account
  withdrawableBalance: { type: Number, default: 0 }, // After payment connected
  
}, { timestamps: true });

// Helper methods for safe display
expertSchema.methods.getSafePaymentDetails = function() {
  if (!this.paymentConnected) return null;
  
  const details = {
    method: this.paymentMethod,
    accountHolderName: this.paymentDetails.accountHolderName
  };
  
  if (this.paymentMethod === 'bank') {
    const acc = this.paymentDetails.accountNumberEnc ? decrypt(this.paymentDetails.accountNumberEnc) : '';
    details.accountNumberLast4 = acc ? '****' + acc.slice(-4) : '';
    details.bankName = this.paymentDetails.bankName;
  } else {
    const mobile = this.paymentDetails.mobileNumberEnc ? decrypt(this.paymentDetails.mobileNumberEnc) : '';
    details.mobileNumberLast4 = mobile ? '****' + mobile.slice(-4) : '';
  }
  
  return details;
};

expertSchema.statics.encrypt = encrypt;
expertSchema.statics.decrypt = decrypt;

module.exports = mongoose.models.Expert || mongoose.model('Expert', expertSchema);