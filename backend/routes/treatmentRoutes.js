const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  getAllTreatments, getTreatmentByClass, suggestField,
  addTreatment, updateTreatment, deleteTreatment
} = require('../controllers/treatmentController');

router.get('/all', getAllTreatments);                  // admin list + search (?search=)
router.get('/suggest', suggestField);                   // ?field=organicTreatment&q=neem
router.get('/by-class/:diseaseClass', getTreatmentByClass); // user-side lookup after scan
router.post('/add', authMiddleware, addTreatment);
router.put('/:id', authMiddleware, updateTreatment);
router.delete('/:id', authMiddleware, deleteTreatment);

module.exports = router;