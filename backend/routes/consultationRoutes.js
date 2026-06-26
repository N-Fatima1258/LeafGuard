const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  getApprovedExperts,
  getOrCreateConsultation,
  sendMessage,
  getUserConsultations,
  getExpertConsultations,
  markMessagesAsRead,
  getUnreadByExpert,        // ← added
  processPayment,
  checkPaymentStatus,
  getExpertPayments,
  verifyPaymentByExpert,
  getAvailablePlans
} = require('../controllers/consultationController');

router.get('/plans', authMiddleware, getAvailablePlans);
router.get('/experts/approved', authMiddleware, getApprovedExperts);

router.get('/consultation/:expertId', authMiddleware, getOrCreateConsultation);
router.post('/consultation/:consultationId/message', authMiddleware, sendMessage);
router.put('/consultation/:consultationId/read', authMiddleware, markMessagesAsRead);
router.post('/consultation/:consultationId/payment', authMiddleware, processPayment);

router.get('/user/consultations', authMiddleware, getUserConsultations);
router.get('/user/unread', authMiddleware, getUnreadByExpert);   // ← added

router.get('/expert/consultations', authMiddleware, getExpertConsultations);
router.get('/expert/payments', authMiddleware, getExpertPayments);
router.post('/expert/payment/:paymentId/verify', authMiddleware, verifyPaymentByExpert);

router.get('/payment/status/:transactionReference', authMiddleware, checkPaymentStatus);

module.exports = router;