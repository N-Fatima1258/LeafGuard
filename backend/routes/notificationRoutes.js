const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  getNotifications, markAsRead, markAllAsRead, deleteNotification, createWeatherAlert
} = require('../controllers/notificationController');

router.get('/', authMiddleware, getNotifications);
router.put('/:id/read', authMiddleware, markAsRead);
router.put('/read-all', authMiddleware, markAllAsRead);
router.delete('/:id', authMiddleware, deleteNotification);
router.post('/weather-alert', authMiddleware, createWeatherAlert); // ✅ added

module.exports = router;