const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { getAdminPayments, updateAdminPayment, getReceivedPayments } = require('../controllers/adminController');

router.get('/payments', authMiddleware, getAdminPayments);
router.post('/payments/update', authMiddleware, updateAdminPayment);
router.get('/received-payments', authMiddleware, getReceivedPayments);

module.exports = router;