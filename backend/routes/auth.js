const express = require('express');
const router = express.Router();
const multer = require('multer'); 
const path = require('path');   
const { login, register, verify, verifyEmail, resetPassword, updateProfile } = require('../controllers/authController'); // Add updateProfile here
const authMiddleware = require('../middleware/authMiddleware');
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/uploads/'); 
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, 
});
router.post('/register', register);
router.post('/login', login);
router.get('/verify', authMiddleware, verify);
router.post('/verify-email', verifyEmail);
router.post('/reset-password', resetPassword);
router.put('/update-profile', authMiddleware, upload.single('image'), updateProfile);
module.exports = router;