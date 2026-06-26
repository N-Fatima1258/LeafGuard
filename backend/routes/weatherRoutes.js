const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { getWeather, geocodeCity, saveLocation } = require('../controllers/weatherController');

router.get('/', authMiddleware, getWeather);
router.get('/geocode', authMiddleware, geocodeCity);
router.post('/location', authMiddleware, saveLocation); // 🌦️ saves location for background alerts

module.exports = router;