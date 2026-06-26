const mongoose = require('mongoose');

const scanHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  prediction:       { type: String, required: true },
  confidence:       { type: Number, required: true },
  is_healthy:       { type: Boolean, required: true },
  model_used:       { type: String },
  imageUrl:         { type: String },  // base64 thumbnail (small) or Cloudinary URL
  disease_info: {
    display:    String,
    urdu:       String,
    severity:   String,
    treatment:  String,
    prevention: String,
  },
  top3_predictions: [
    {
      disease:    String,
      raw_class:  String,
      confidence: Number,
    }
  ],
}, { timestamps: true });

module.exports = mongoose.model('ScanHistory', scanHistorySchema);