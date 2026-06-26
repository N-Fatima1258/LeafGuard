const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');

// Import the controller methods
const { 
  getScanHistory, 
  saveScan, 
  deleteScan 
} = require('../controllers/scanController');

// Define Routes
router.get('/history', authMiddleware, getScanHistory);
router.post('/save', authMiddleware, saveScan);
router.delete('/:id', authMiddleware, deleteScan);

module.exports = router;