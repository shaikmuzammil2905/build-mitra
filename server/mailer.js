const nodemailer = require('nodemailer');

const getTransporter = () => {
  const user = process.env.SMTP_USER || 'buildmitra12@gmail.com';
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: {
      user,
      pass
    }
  });
};

const sendEmail = async ({ to, subject, html, text }) => {
  const fromName = process.env.SMTP_FROM_NAME || 'BuildMitra';
  const fromUser = process.env.SMTP_USER || 'buildmitra12@gmail.com';
  const transporter = getTransporter();

  const info = await transporter.sendMail({
    from: `"${fromName}" <${fromUser}>`,
    to,
    subject,
    text: text || subject,
    html
  });

  return {
    messageId: info.messageId,
    accepted: info.accepted
  };
};

const sendOtpEmail = async (toEmail, otp, name = 'Partner') => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 14px; overflow: hidden;">
      <div style="background: linear-gradient(90deg, #093649, #0E7C86); padding: 20px 24px; color: #ffffff;">
        <h2 style="margin: 0; font-size: 20px;">BuildMitra Verification Code</h2>
        <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.9;">Build • Renovate • Repair • Maintain</p>
      </div>
      <div style="padding: 24px; color: #1e293b;">
        <p style="margin-top: 0;">Hi <strong>${name}</strong>,</p>
        <p>Use the One-Time Password (OTP) below to verify your BuildMitra account:</p>
        <div style="background: #f1f5f9; border: 1px dashed #0E7C86; border-radius: 10px; padding: 16px; text-align: center; margin: 20px 0;">
          <span style="font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #093649;">${otp}</span>
        </div>
        <p style="font-size: 13px; color: #64748b;">This OTP is valid for 10 minutes. Do not share it with anyone.</p>
      </div>
    </div>
  `;

  return sendEmail({
    to: toEmail,
    subject: `${otp} is your BuildMitra verification OTP`,
    text: `Hi ${name}, your BuildMitra verification OTP is ${otp}. Valid for 10 minutes.`,
    html
  });
};

const sendForgotPasswordEmail = async (toEmail, resetLink, name = 'User') => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 14px; overflow: hidden;">
      <div style="background: linear-gradient(90deg, #093649, #0E7C86); padding: 20px 24px; color: #ffffff;">
        <h2 style="margin: 0; font-size: 20px;">Reset Your BuildMitra Password</h2>
        <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.9;">Account Security Notification</p>
      </div>
      <div style="padding: 24px; color: #1e293b;">
        <p style="margin-top: 0;">Hi <strong>${name}</strong>,</p>
        <p>We received a request to reset the password for your BuildMitra account (<strong>${toEmail}</strong>). Click the button below to set a new password:</p>
        <div style="text-align: center; margin: 24px 0;">
          <a href="${resetLink}" style="display: inline-block; background: #0B4EA2; color: #ffffff; text-decoration: none; font-weight: 700; padding: 12px 26px; border-radius: 10px; font-size: 14px;">
            Reset Password
          </a>
        </div>
        <p style="font-size: 12px; color: #64748b; word-break: break-all;">Or open this link directly:<br/><a href="${resetLink}">${resetLink}</a></p>
        <p style="font-size: 12px; color: #64748b;">This link expires in 30 minutes. Once changed, you can log in immediately using your new password.</p>
      </div>
    </div>
  `;

  return sendEmail({
    to: toEmail,
    subject: 'Reset your BuildMitra account password',
    text: `Hi ${name}, reset your BuildMitra password using this link: ${resetLink}`,
    html
  });
};

module.exports = {
  sendEmail,
  sendOtpEmail,
  sendForgotPasswordEmail
};
