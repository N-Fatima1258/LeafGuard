require('dotenv').config();
const nodemailer = require('nodemailer');

const testEmail = async () => {
  try {
    console.log('Testing email configuration...');
    console.log('EMAIL_USER:', process.env.EMAIL_USER);
    console.log(' EMAIL_PASS:', process.env.EMAIL_PASS ? ' Set' : ' Not set');
    
    // Note: It's createTransport (not createTransporter)
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    console.log('Sending test email...');

    const info = await transporter.sendMail({
      from: `"LeafGuard Test" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER, // Send to yourself
      subject: ' LeafGuard Email Test',
      html: '<h1>Email is working! </h1><p>Your LeafGuard email setup is successful.</p>',
    });

    console.log(' Test email sent successfully!');
    console.log(' Message ID:', info.messageId);
    console.log(' Check your inbox at:', process.env.EMAIL_USER);
    
  } catch (error) {
    console.error('Test email failed:', error.message);
    console.error('Full error:', error);
  }
};

testEmail();