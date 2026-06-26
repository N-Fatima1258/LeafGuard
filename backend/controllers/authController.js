const User = require("../models/user");
const Expert = require("../models/Expert");
const RejectedExpert = require("../models/RejectedExpert");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const { welcomeEmail } = require('../utils/emailTemplates');
const { createNotification } = require('./notificationController'); // 🔔 added

const createTransporter = () => nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});
const sendEmail = async (to, subject, html) => {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: `"LeafGuard Platform" <${process.env.EMAIL_USER}>`,
    to, subject, html,
  });
};
const verifyEmailExists = async (email) => {
  const transporter = createTransporter();
  try {
    await transporter.verify();
    return true;
  } catch {
    return false;
  }
};
const register = async (req, res) => {
  try {
    const {
      name, email, password, role,
      cnic, expertise, yearsExperience, socialLink, bio,
      education, experienceList, profilePic,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }
    const assignedRole = (role === 'admin') ? 'user' : (role || 'user');

    if (assignedRole === 'expert') {
      if (!cnic) {
        return res.status(400).json({ success: false, message: "CNIC is required for expert registration" });
      }
      const approvedExpert = await Expert.findOne({ cnic, status: 'approved' });
      if (approvedExpert) {
        return res.status(400).json({ success: false, message: "An expert with this CNIC is already approved." });
      }
      const pendingExpert = await Expert.findOne({ cnic, status: 'pending' });
      if (pendingExpert) {
        return res.status(400).json({ success: false, message: "An application with this CNIC is already pending review." });
      }
      await RejectedExpert.findOneAndDelete({ cnic });
    }
    let savedUser;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      if (assignedRole === 'user') {
        return res.status(400).json({ success: false, message: "User already exists with this email" });
      }
      savedUser = existingUser;
    } else {
      if (assignedRole === 'user') {
        try {
          await sendEmail(
            email,
            'Welcome to LeafGuard! ',
            welcomeEmail(name)
          );
        } catch (emailErr) {
          console.error('Email send failed - possibly invalid email:', emailErr.message);
          return res.status(400).json({
            success: false,
            message: "Could not send confirmation email. Please check your email address and try again."
          });
        }
      }
      const hashedPassword = await bcrypt.hash(password, 10);
      savedUser = await new User({
        name, email, password: hashedPassword,
        role: assignedRole === 'expert' ? 'user' : assignedRole
      }).save();
    }
    if (assignedRole === 'expert') {
      const newExpert = new Expert({
        userId: savedUser._id,
        name, email,
        cnic: cnic || '',
        specialization: expertise || '',
        expertise: expertise || '',
        yearsExperience: yearsExperience || '',
        socialLink: socialLink || '',
        bio: bio || '',
        profilePic: profilePic || '',
        education: Array.isArray(education) ? education : [],
        experienceList: Array.isArray(experienceList) ? experienceList : [],
        status: 'pending',
      });
      await newExpert.save();

      // 🔔 Notify all admins of the new expert application
      try {
        await createNotification({
          recipientId: 'all_admins',
          recipientRole: 'admin',
          type: 'expert_apply',
          title: 'New Expert Application',
          message: `${name} applied to become an expert.`,
          link: '/admin-dashboard/expert-approval', // ✅ fixed path
          relatedId: newExpert._id
        });
      } catch (notifErr) {
        console.error('Failed to create admin notification:', notifErr.message);
      }
    }

    res.status(201).json({
      success: true,
      message: `${assignedRole.charAt(0).toUpperCase() + assignedRole.slice(1)} registered successfully`,
    });
  } catch (error) {
    console.error('Registration Error:', error.message);
    res.status(500).json({ success: false, message: error.message || "Server Error" });
  }
};

const login = async (req, res) => {
  try {
    const { emailOrExpertId, password } = req.body;
    if (!emailOrExpertId || !password) {
      return res.status(400).json({ success: false, message: "Email/Expert ID and password are required" });
    }

    const isExpertId = emailOrExpertId.includes('/leafguard');
    if (isExpertId) {
      const expert = await Expert.findOne({ expertId: emailOrExpertId, status: 'approved' });
      if (!expert) return res.status(404).json({ success: false, message: "Expert ID not found or not approved" });
      if (password !== expert.expertPassword) return res.status(400).json({ success: false, message: "Invalid Expert ID or password" });

      const user = await User.findById(expert.userId);
      if (!user) return res.status(404).json({ success: false, message: "User account not found" });

      const token = jwt.sign({ id: user._id, role: 'expert' }, process.env.JWT_SECRET, { expiresIn: '1h' });
      return res.status(200).json({
        success: true,
        message: "Expert login successful!",
        token,
        user: {
          id: user._id,
          name: expert.name || user.name,
          email: user.email,
          role: 'expert',
          profileId: expert._id,
          expertId: expert.expertId,
          profilePic: expert.profilePic || user.profilePic
        },
      });
    } else {
      const user = await User.findOne({ email: emailOrExpertId });
      if (!user) return res.status(404).json({ success: false, message: "User not found" });

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(400).json({ success: false, message: "Invalid credentials" });

      const actualRole = user.role;
      const expertProfile = await Expert.findOne({ userId: user._id });
      const token = jwt.sign({ id: user._id, role: actualRole }, process.env.JWT_SECRET, { expiresIn: '1h' });

      res.status(200).json({
        success: true,
        message: "Login successful!",
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: actualRole,
          profilePic: user.profilePic || null,
          profileId: expertProfile ? expertProfile._id : null,
          expertId: expertProfile?.expertId || null
        },
      });
    }
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ success: false, message: "Login error" });
  }
};

const verify = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    if (!userId) return res.status(401).json({ success: false, message: "Invalid Token Payload" });

    const user = await User.findById(userId).select('-password');
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    res.json({
      success: true,
      user: { id: user._id, name: user.name, email: user.email, role: req.user.role, profilePic: user.profilePic }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

const verifyEmail = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ success: false, message: "Email not found in records" });
    res.json({ success: true, message: "Email verified" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ success: true, message: "Password updated successfully!" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to update password" });
  }
};

const updateProfile = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    if (!userId) return res.status(401).json({ success: false, message: "Unauthorized: No user ID" });

    const { name, newPassword } = req.body;
    let updateFields = {};
    if (name) updateFields.name = name;
    if (req.file) updateFields.profilePic = req.file.path || req.file.secure_url;
    if (newPassword && newPassword.trim() !== "") {
      updateFields.password = await bcrypt.hash(newPassword, 10);
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId, { $set: updateFields }, { returnDocument: 'after' }
    ).select("-password");

    if (!updatedUser) return res.status(404).json({ success: false, message: "User not found" });

    const expert = await Expert.findOne({ userId: updatedUser._id });
    if (expert) {
      await Expert.findOneAndUpdate(
        { userId: updatedUser._id },
        { $set: { name: updatedUser.name, profilePic: updatedUser.profilePic } },
        { returnDocument: 'after' }
      );
    }

    res.status(200).json({
      success: true,
      user: {
        id: updatedUser._id, name: updatedUser.name,
        email: updatedUser.email, role: req.user.role,
        profilePic: updatedUser.profilePic,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { register, login, verify, verifyEmail, resetPassword, updateProfile };