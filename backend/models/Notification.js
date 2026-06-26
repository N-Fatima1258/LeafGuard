const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipientId: { type: mongoose.Schema.Types.ObjectId, required: true },
  recipientRole: { type: String, enum: ['admin', 'user', 'expert'], required: true },

  type: {
    type: String,
    enum: ['expert_apply', 'feedback', 'message', 'weather'],
    required: true
  },

  title: { type: String, required: true },
  message: { type: String, required: true },

  link: { type: String, default: '' },
  isRead: { type: Boolean, default: false },

  relatedId: { type: mongoose.Schema.Types.ObjectId, default: null },

  // 🌦️ Prevents the weather job from sending duplicate alerts.
  dedupeKey: { type: String, default: null },

}, { timestamps: true });

notificationSchema.index({ recipientId: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ dedupeKey: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);