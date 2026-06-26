const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  submitFeedback,
  getAllFeedback,
  updateFeedbackStatus,
  deleteFeedback
} = require('../controllers/feedbackController');

// Public - anyone can submit
router.post('/', submitFeedback);

// Admin only
router.get('/', authMiddleware, getAllFeedback);
router.put('/:id/status', authMiddleware, updateFeedbackStatus);
router.delete('/:id', authMiddleware, deleteFeedback);

module.exports = router;