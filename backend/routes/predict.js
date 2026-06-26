const express   = require('express');
const axios     = require('axios');
const multer    = require('multer');
const FormData  = require('form-data');
const router    = express.Router();
const fs = require('fs');
const path = require('path');

const upload = multer(); // memory storage

const VALID_MODELS = ['Basic', 'Medium', 'Advance'];
const AI_BASE_URL  = 'http://localhost:8000';

// ── POST /api/predict/detect-disease ─────────────────────────────────────────
router.post('/detect-disease', upload.single('image'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ status: 'error', error: 'No image uploaded' });
    }

    const modelName = req.body.model || 'Advance';

    if (!VALID_MODELS.includes(modelName)) {
        return res.status(400).json({
            status: 'error',
            error: `Invalid model. Choose from: ${VALID_MODELS.join(', ')}`
        });
    }

    try {
        const formData = new FormData();
        formData.append('file', req.file.buffer, {
            filename:    req.file.originalname || 'leaf.jpg',
            contentType: req.file.mimetype     || 'image/jpeg',
        });
        formData.append('model_name', modelName);

        const aiResponse = await axios.post(
            `${AI_BASE_URL}/predict`,
            formData,
            {
                headers: formData.getHeaders(),
                timeout: 60000,   // 60 s — first call loads the model into memory
            }
        );

        return res.json(aiResponse.data);

    } catch (err) {
        if (err.code === 'ECONNREFUSED') {
            return res.status(503).json({
                status: 'error',
                error:  'AI service is offline. Run: cd ai_services && python main.py'
            });
        }
        if (err.code === 'ECONNABORTED') {
            return res.status(504).json({
                status: 'error',
                error:  'AI service timed out. The model may still be loading — try again.'
            });
        }

        console.error('AI service error:', err.message);
        return res.status(500).json({
            status: 'error',
            error:  err.response?.data?.message || 'AI service connection failed.'
        });
    }
});

// ── GET /api/predict/ai-health ────────────────────────────────────────────────
router.get('/ai-health', async (req, res) => {
    try {
        const response = await axios.get(`${AI_BASE_URL}/health`, { timeout: 5000 });
        res.json(response.data);
    } catch (err) {
        res.status(503).json({
            status:  'unavailable',
            message: 'Python AI service is not running'
        });
    }
});
router.get('/classes', (req, res) => {
    try {
        const classesPath = path.join(__dirname, '..', '..', 'ai_services', 'classes.json');
        const classes = JSON.parse(fs.readFileSync(classesPath, 'utf-8'));
        res.json({ success: true, classes });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Could not load classes' });
    }
});

module.exports = router;