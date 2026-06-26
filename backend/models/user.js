const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ['user', 'admin', 'expert'],
    default: 'user'
  },
  profilePic: { type: String, default: '' },

  // Saved location used by the background weather-alert job.
  // Filled in automatically when the user opens the Weather page.
  location: {
    city:      { type: String, default: '' },
    lat:       { type: Number, default: null },
    lon:       { type: Number, default: null },
    updatedAt: { type: Date,   default: null },
  },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);