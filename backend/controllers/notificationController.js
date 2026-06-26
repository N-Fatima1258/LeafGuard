const Notification = require('../models/Notification');
const Admin = (() => { try { return require('../models/Admin'); } catch { return null; } })();

const createNotification = async ({ recipientId, recipientRole, type, title, message, link = '', relatedId = null }) => {
  try {
    if (recipientRole === 'admin' && recipientId === 'all_admins') {
      const User = require('../models/user');
      const admins = await User.find({ role: 'admin' }).select('_id').lean();
      if (admins.length === 0) return;
      const docs = admins.map(a => ({
        recipientId: a._id, recipientRole: 'admin', type, title, message, link, relatedId
      }));
      await Notification.insertMany(docs);
      return;
    }
    await Notification.create({ recipientId, recipientRole, type, title, message, link, relatedId });
  } catch (err) {
    console.error('Notification creation failed:', err.message);
  }
};

// 🌦️ Create a weather notification with dedup so we don't spam the same alert.
const createWeatherNotification = async ({
  user, title, message, link = '', dedupeKey = null, dedupeWindowMs = 6 * 60 * 60 * 1000,
}) => {
  try {
    if (dedupeKey) {
      const since = new Date(Date.now() - dedupeWindowMs);
      const existing = await Notification.findOne({ dedupeKey, createdAt: { $gte: since } }).lean();
      if (existing) return false; // already alerted recently
    }
    await Notification.create({
      recipientId: user._id,
      recipientRole: user.role || 'user',
      type: 'weather',
      title: title || 'Weather Alert',
      message,
      link,
      dedupeKey,
      relatedId: null,
    });
    return true;
  } catch (err) {
    console.error('Weather notification failed:', err.message);
    return false;
  }
};

const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ recipientId: req.user.id })
      .sort({ createdAt: -1 }).limit(50).lean();
    const unreadCount = await Notification.countDocuments({ recipientId: req.user.id, isRead: false });
    res.json({ success: true, notifications, unreadCount });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const markAsRead = async (req, res) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, recipientId: req.user.id }, { isRead: true });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany({ recipientId: req.user.id, isRead: false }, { isRead: true });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const deleteNotification = async (req, res) => {
  try {
    await Notification.findOneAndDelete({ _id: req.params.id, recipientId: req.user.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Kept for backward compatibility (client-triggered alert).
const createWeatherAlert = async (req, res) => {
  try {
    const { title, message, link, time } = req.body;
    if (!message) return res.status(400).json({ success: false, error: 'message is required' });
    await Notification.create({
      recipientId: req.user.id,
      recipientRole: req.user.role,
      type: 'weather',
      title: title || 'Weather Alert',
      message: time ? `${message} (Expected at ${time})` : message,
      link: link || '',
      relatedId: null
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

module.exports = {
  createNotification, createWeatherNotification,
  getNotifications, markAsRead, markAllAsRead, deleteNotification, createWeatherAlert
};