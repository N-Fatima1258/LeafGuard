const approvalEmail = (expert, expertId, expertPassword) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
  <div style="max-width: 600px; margin: 0 auto; background: #f9fafb; padding: 40px 20px;">
    <div style="background: linear-gradient(135deg, #166534 0%, #15803d 100%); border-radius: 16px 16px 0 0; padding: 32px; text-align: center;">
      <h1 style="color: green; margin: 0; font-size: 32px; font-weight: 900; letter-spacing: -0.5px;">LeafGuard</h1>
      <p style="color: #86efac; margin: 10px 0 0; font-size: 14px; font-weight: 600;">Expert Approval Notification</p>
    </div>
    <div style="background: white; border-radius: 0 0 16px 16px; padding: 40px; border: 1px solid #e5e7eb; border-top: none;">
      <h2 style="color: #166534; font-size: 24px; margin: 0 0 20px; font-weight: 800;">Congratulations, ${expert.name}!</h2>
      <p style="color: #374151; line-height: 1.8; margin: 0 0 24px; font-size: 15px;">
        Your application to join <strong>LeafGuard</strong> as a verified <strong style="color: #16a34a;">Plant Expert</strong> has been <strong style="color: #16a34a;">approved</strong>!
      </p>
      <p style="color: #374151; line-height: 1.8; margin: 0 0 30px; font-size: 15px;">
        Your expertise in <strong>${expert.specialization || expert.expertise || 'Plant Sciences'}</strong> will be a valuable asset to our community.
      </p>
      <div style="background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%); border: 3px solid #86efac; border-radius: 12px; padding: 28px; margin: 30px 0;">
        <h3 style="color: #166534; margin: 0 0 20px; font-size: 18px; font-weight: 800; text-align: center;">Your Expert Login Credentials</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 12px 0; color: #6b7280; font-size: 14px; font-weight: 600;">Expert ID:</td>
            <td style="padding: 12px 0; color: #111827; font-weight: 700; font-size: 15px; font-family: 'Courier New', monospace; background: white; padding: 8px 12px; border-radius: 6px;">${expertId}</td>
          </tr>
          <tr>
            <td style="padding: 12px 0; color: #6b7280; font-size: 14px; font-weight: 600;">Password:</td>
            <td style="padding: 12px 0; color: #111827; font-weight: 700; font-size: 15px; font-family: 'Courier New', monospace; background: white; padding: 8px 12px; border-radius: 6px;">${expertPassword}</td>
          </tr>
        </table>
        <p style="color: #15803d; font-size: 12px; margin: 16px 0 0; background: white; padding: 10px; border-radius: 6px; border-left: 3px solid #16a34a;">
          <strong>Important:</strong> Your password is your CNIC number. Keep these credentials safe!
        </p>
      </div>
      <div style="background: #fef3c7; border: 2px solid #fbbf24; border-radius: 12px; padding: 20px; margin: 24px 0;">
        <p style="color: #92400e; margin: 0; font-size: 14px; line-height: 1.7;">
          <strong>Login Instructions:</strong><br>
          • Use your <strong>Expert ID</strong> to access the Expert Dashboard<br>
          • You can still use your email (<strong>${expert.email}</strong>) to access your regular user account
        </p>
      </div>
      <p style="color: #6b7280; font-size: 13px; line-height: 1.6; margin: 30px 0 0; text-align: center;">
        If you have any questions, feel free to contact our support team.
      </p>
      <div style="margin-top: 40px; padding-top: 24px; border-top: 2px solid #f3f4f6; text-align: center;">
        <p style="color: #9ca3af; font-size: 12px; margin: 0;">
          © ${new Date().getFullYear()} LeafGuard. All rights reserved.<br>
          Protecting Plants, Growing Knowledge
        </p>
      </div>
    </div>
  </div>
</body>
</html>
`;

const rejectionEmail = (expert) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
  <div style="max-width: 600px; margin: 0 auto; background: #f9fafb; padding: 40px 20px;">
    <div style="background: linear-gradient(135deg, #166534 0%, #15803d 100%); border-radius: 16px 16px 0 0; padding: 32px; text-align: center;">
      <h1 style="color: green; margin: 0; font-size: 32px; font-weight: 900;">LeafGuard</h1>
      <p style="color: #86efac; margin: 10px 0 0; font-size: 14px;">Expert Application Update</p>
    </div>
    <div style="background: white; border-radius: 0 0 16px 16px; padding: 40px; border: 1px solid #e5e7eb; border-top: none;">
      <h2 style="color: #374151; font-size: 24px; margin: 0 0 20px; font-weight: 700;">Dear ${expert.name},</h2>
      <p style="color: #374151; line-height: 1.8; margin: 0 0 24px; font-size: 15px;">
        Thank you sincerely for your interest in joining <strong>LeafGuard</strong> as a verified Expert.
      </p>
      <p style="color: #374151; line-height: 1.8; margin: 0 0 30px; font-size: 15px;">
        After careful review, we regret to inform you that we are <strong>unable to approve</strong> your application at this time.
      </p>
      <div style="background: #fef9c3; border: 2px solid #fde68a; border-radius: 12px; padding: 24px; margin: 30px 0;">
        <p style="color: #92400e; margin: 0; font-size: 14px; line-height: 1.7;">
          <strong>Reapplication:</strong><br>
          You are welcome to <strong>reapply in the future</strong> with updated credentials. Your CNIC has been cleared for re-submission.
        </p>
      </div>
      <p style="color: #374151; line-height: 1.8; margin: 30px 0; font-size: 15px;">
        We appreciate your understanding and wish you all the best in your professional endeavors. 🌱
      </p>
      <p style="color: #374151; line-height: 1.8; font-size: 15px;">
        Warm regards,<br/>
        <strong style="color: #166534;">The LeafGuard Team</strong>
      </p>
      <div style="margin-top: 40px; padding-top: 24px; border-top: 2px solid #f3f4f6; text-align: center;">
        <p style="color: #9ca3af; font-size: 12px; margin: 0;">
          © ${new Date().getFullYear()} LeafGuard. All rights reserved.<br>
          Protecting Plants, Growing Knowledge
        </p>
      </div>
    </div>
  </div>
</body>
</html>
`;

const welcomeEmail = (name) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
  <div style="max-width: 600px; margin: 0 auto; background: #f9fafb; padding: 40px 20px;">
    <div style="background: linear-gradient(135deg, #166534 0%, #15803d 100%); border-radius: 16px 16px 0 0; padding: 32px; text-align: center;">
      <h1 style="color: #4ade80; margin: 0; font-size: 32px; font-weight: 900; letter-spacing: -0.5px;">🌿 LeafGuard</h1>
      <p style="color: #86efac; margin: 10px 0 0; font-size: 14px; font-weight: 600;">Welcome to the Community!</p>
    </div>
    <div style="background: white; border-radius: 0 0 16px 16px; padding: 40px; border: 1px solid #e5e7eb; border-top: none;">
      <h2 style="color: #166534; font-size: 24px; margin: 0 0 20px; font-weight: 800;">Welcome, ${name}! 🎉</h2>
      <p style="color: #374151; line-height: 1.8; margin: 0 0 24px; font-size: 15px;">
        Thank you for joining <strong>LeafGuard</strong> — your smart companion for protecting crops and growing knowledge!
      </p>
      <div style="background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%); border: 2px solid #86efac; border-radius: 12px; padding: 28px; margin: 24px 0;">
        <h3 style="color: #166534; margin: 0 0 16px; font-size: 16px; font-weight: 800;">🚀 What you can do with LeafGuard:</h3>
        <ul style="margin: 0; padding: 0 0 0 20px; color: #374151; font-size: 14px; line-height: 2;">
          <li><strong>Scan your crops</strong> — AI-powered disease detection</li>
          <li><strong>Get weather alerts</strong> — personalized farm weather insights</li>
          <li><strong>Consult experts</strong> — chat with verified plant experts</li>
          <li><strong>View scan history</strong> — track your crop health over time</li>
        </ul>
      </div>
      <p style="color: #374151; line-height: 1.8; font-size: 15px;">
        Head to your dashboard to get started. If you have any questions, our support team is always here to help.
      </p>
      <p style="color: #6b7280; font-size: 13px; text-align: center;">
        Happy farming! 
      </p>
      <div style="margin-top: 32px; padding-top: 24px; border-top: 2px solid #f3f4f6; text-align: center;">
        <p style="color: #9ca3af; font-size: 12px; margin: 0;">
          © ${new Date().getFullYear()} LeafGuard. All rights reserved.<br>
          Protecting Plants, Growing Knowledge
        </p>
      </div>
    </div>
  </div>
</body>
</html>
`;

module.exports = { approvalEmail, rejectionEmail, welcomeEmail };