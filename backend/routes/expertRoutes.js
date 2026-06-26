const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  getAllExperts,
  getRejectedExperts,
  getExpertById,
  approveExpert,
  rejectExpert,
  getExpertPaymentStatus,
  connectPaymentMethod,
  updatePaymentMethod,
  disconnectPaymentMethod
} = require('../controllers/expertController');

// Admin routes
router.get('/all', getAllExperts);
router.get('/rejected', getRejectedExperts);
router.get('/:id', getExpertById);
router.post('/:id/approve', approveExpert);
router.post('/:id/reject', rejectExpert);

// Expert payment routes
router.get('/payment/status', authMiddleware, getExpertPaymentStatus);
router.post('/payment/connect', authMiddleware, connectPaymentMethod);
router.put('/payment/update', authMiddleware, updatePaymentMethod);
router.delete('/payment/disconnect', authMiddleware, disconnectPaymentMethod);

module.exports = router;