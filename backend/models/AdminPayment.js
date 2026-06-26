const mongoose = require('mongoose');
const crypto = require('crypto');

// Encryption helpers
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

const adminPaymentSchema = new mongoose.Schema({
  bank: {
    accountHolderName: { type: String, default: 'LeafGuard Platform' },
    bankName: { type: String, default: '' },
    accountNumberEnc: { type: String, default: '' },
    ibanEnc: { type: String, default: '' }
  }
}, { timestamps: true });

// Method to get safe (masked) details
adminPaymentSchema.methods.getSafeDetails = function() {
  const bankAcc = this.bank.accountNumberEnc ? decrypt(this.bank.accountNumberEnc) : '';

  return {
    bank: {
      accountHolderName: this.bank.accountHolderName,
      bankName: this.bank.bankName,
      accountNumberLast4: bankAcc ? '****' + bankAcc.slice(-4) : '',
      hasAccount: !!bankAcc
    }
  };
};

adminPaymentSchema.statics.encrypt = encrypt;
adminPaymentSchema.statics.decrypt = decrypt;

module.exports = mongoose.models.AdminPayment || mongoose.model('AdminPayment', adminPaymentSchema);