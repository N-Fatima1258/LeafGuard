const mongoose = require('mongoose');

const rejectedExpertSchema = new mongoose.Schema({
  originalId: { type: mongoose.Schema.Types.ObjectId }, // original Expert _id before rejection
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: { type: String },
  email: { type: String },
  cnic: { type: String, unique: true, sparse: true },
  specialization: { type: String },
  expertise: { type: String },
  yearsExperience: { type: String },
  socialLink: { type: String },
  bio: { type: String },
  profilePic: { type: String, default: '' },
  education: [
    {
      degree: { type: String },
      institute: { type: String },
      docBase64: { type: String, default: '' },
      docName: { type: String, default: '' },
    }
  ],
  experienceList: [
    {
      title: { type: String },
      company: { type: String },
      docBase64: { type: String, default: '' },
      docName: { type: String, default: '' },
    }
  ],
  rejectedAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.models.RejectedExpert || mongoose.model('RejectedExpert', rejectedExpertSchema);