import { sendMail, signOtpToken } from './_smtp.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { email, name } = req.body || {};
  if (!email || !String(email).includes('@')) {
    return res.status(400).json({ error: 'Valid Gmail / email address is required' });
  }

  const normalized = String(email).trim().toLowerCase();
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = Date.now() + 10 * 60 * 1000;
  const otpToken = signOtpToken(normalized, otp, expiresAt);

  try {
    await sendMail({
      to: normalized,
      subject: `${otp} is your BuildMitra verification OTP`,
      text: `Hi ${name || normalized.split('@')[0]}, your BuildMitra verification OTP is ${otp}. Valid for 10 minutes.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 14px; overflow: hidden;">
          <div style="background: linear-gradient(90deg, #093649, #0E7C86); padding: 20px 24px; color: #ffffff;">
            <h2 style="margin: 0; font-size: 20px;">BuildMitra Verification Code</h2>
            <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.9;">Build • Renovate • Repair • Maintain</p>
          </div>
          <div style="padding: 24px; color: #1e293b;">
            <p style="margin-top: 0;">Hi <strong>${name || normalized.split('@')[0]}</strong>,</p>
            <p>Use the One-Time Password (OTP) below to verify your BuildMitra account:</p>
            <div style="background: #f1f5f9; border: 1px dashed #0E7C86; border-radius: 10px; padding: 16px; text-align: center; margin: 20px 0;">
              <span style="font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #093649;">${otp}</span>
            </div>
            <p style="font-size: 13px; color: #64748b;">This OTP is valid for 10 minutes. Do not share it with anyone.</p>
          </div>
        </div>
      `
    });
    return res.status(200).json({ success: true, otpToken, message: `OTP sent to ${normalized}` });
  } catch (err) {
    console.error('Vercel SMTP OTP error:', err);
    return res.status(500).json({ error: `SMTP failed: ${err.message}` });
  }
}
