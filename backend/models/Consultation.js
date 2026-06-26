const mongoose = require('mongoose');

const consultationSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  expertId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Expert', 
    required: true 
  },
  messages: [
    {
      senderId: { 
        type: mongoose.Schema.Types.ObjectId, 
        required: true 
      },
      senderType: { 
        type: String, 
        enum: ['user', 'expert'], 
        required: true 
      },
      content: { 
        type: String, 
        required: true 
      },
      timestamp: { 
        type: Date, 
        default: Date.now 
      },
      isRead: { 
        type: Boolean, 
        default: false 
      }
    }
  ],
  status: {
    type: String,
    enum: ['active', 'pending_payment', 'completed', 'cancelled'],
    default: 'active'
  },
  freeMessagesUsed: {
    type: Number,
    default: 0
  },
  // Whether the user has ever paid at least once for this consultation thread
  isPaid: {
    type: Boolean,
    default: false
  },
  paymentAmount: {
    type: Number,
    default: 0
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'easypaisa', 'jazzcash', ''],
    default: ''
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', ''],
    default: ''
  },
  lastMessageAt: {
    type: Date,
    default: Date.now
  },

  // ── Subscription / plan fields ──────────────────────────────────────────
  // Which plan is currently active for this consultation thread
  activePlan: {
    type: String,
    enum: ['none', 'basic', 'weekly', 'monthly', 'yearly'],
    default: 'none'
  },
  // When the active plan expires (null = no plan / free tier)
  planExpiresAt: {
    type: Date,
    default: null
  },
  // Total messages allowed under the current plan (set when plan is activated)
  planMessageLimit: {
    type: Number,
    default: 0
  },
  // Messages sent under the current paid plan
  planMessagesUsed: {
    type: Number,
    default: 0
  }

}, { timestamps: true });

// ── Helpers ────────────────────────────────────────────────────────────────

// Returns true when a plan is currently valid (not expired and messages not exhausted)
consultationSchema.methods.hasPlanActive = function () {
  if (this.activePlan === 'none') return false;
  const now = new Date();
  if (this.planExpiresAt && this.planExpiresAt < now) return false;
  if (this.planMessageLimit > 0 && this.planMessagesUsed >= this.planMessageLimit) return false;
  return true;
};

// Indexes
consultationSchema.index({ userId: 1, expertId: 1 });
consultationSchema.index({ status: 1 });
consultationSchema.index({ lastMessageAt: -1 });

module.exports = mongoose.model('Consultation', consultationSchema);