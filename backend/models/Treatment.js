const mongoose = require('mongoose');

const treatmentSchema = new mongoose.Schema({
  diseaseClass: { type: String, required: true, unique: true }, // matches classes.json raw class name
  diseaseName: { type: String, required: true },                // display name e.g. "Tomato Late Blight"
  leafCondition: { type: String, required: true },
  organicTreatment: { type: String, required: true },
  culturalControl: { type: String, required: true },
  chemicalTreatment: { type: String, required: true },

  // Auto-translated Urdu versions — filled in by the controller on save/update
  diseaseName_ur: { type: String, default: '' },
  leafCondition_ur: { type: String, default: '' },
  organicTreatment_ur: { type: String, default: '' },
  culturalControl_ur: { type: String, default: '' },
  chemicalTreatment_ur: { type: String, default: '' },
}, { timestamps: true });

treatmentSchema.index({ diseaseName: 'text', leafCondition: 'text' });

module.exports = mongoose.model('Treatment', treatmentSchema);