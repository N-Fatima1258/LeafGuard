const Feedback = require('../models/Feedback');
const { createNotification } = require('./notificationController');

// POST /api/feedback - Submit contact form
const submitFeedback = async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, error: 'All fields are required' });
    }
    const feedback = new Feedback({ name, email, message });
    await feedback.save();

    // 🔔 Notify the admin
    try {
      await createNotification({
        recipientId: 'all_admins',
        recipientRole: 'admin',
        type: 'feedback',
        title: 'New Feedback Received',
        message: `${name} sent feedback: "${message.slice(0, 60)}${message.length > 60 ? '...' : ''}"`,
        link: '/admin-dashboard/feedback', // ✅ fixed path
        relatedId: feedback._id
      });
    } catch (notifErr) {
      console.error('Failed to create admin notification:', notifErr.message);
    }

    res.status(201).json({ success: true, message: 'Feedback submitted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// GET /api/feedback - Get all feedback (admin)
const getAllFeedback = async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, feedbacks });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// PUT /api/feedback/:id/status - Update feedback status (admin)
const updateFeedbackStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['new', 'read', 'resolved'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }
    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!feedback) return res.status(404).json({ success: false, error: 'Feedback not found' });
    res.json({ success: true, feedback });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// DELETE /api/feedback/:id - Delete feedback (admin)
const deleteFeedback = async (req, res) => {
  try {
    await Feedback.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Feedback deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

module.exports = { submitFeedback, getAllFeedback, updateFeedbackStatus, deleteFeedback };