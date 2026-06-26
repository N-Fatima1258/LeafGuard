const mongoose = require('mongoose');
const BlogSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  content: {
    type: String,
    required: true,
  },
  // Auto-translated Urdu versions — filled in by the controller on save/update
  title_ur:   { type: String, default: '' },
  content_ur: { type: String, default: '' },
  image: {
    type: String,
    default: '',
  },
  category: {
    type: String,
    enum: ['Farming', 'Diseases', 'Tips', 'Technology'],
    default: 'Farming',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});
BlogSchema.index({ createdAt: -1 });
module.exports = mongoose.model('Blog', BlogSchema);