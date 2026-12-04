import { sendMail, signResetToken } from './_smtp.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { email, frontendOrigin } = req.body || {};
  if (!email || !String(email).includes('@')) {
    return res.status(400).json({ error: 'Valid Gmail / email address is required' });
  }

  const normalized = String(email).trim().toLowerCase();
  const expiresAt = Date.now() + 30 * 60 * 1000;
  const token = signResetToken(normalized, expiresAt);
  const baseUrl = (frontendOrigin || process.env.FRONTEND_URL || 'https://build-mitra-liard.vercel.app').replace(/\/$/, '');
  const resetLink = `${baseUrl}/reset-password?token=${encodeURIComponent(token)}&email=${encodeURIComponent(normalized)}`;

  try {
    await sendMail({
      to: normalized,
      subject: 'Reset your BuildMitra account password',
      text: `Reset your BuildMitra password using this link: ${resetLink}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 14px; overflow: hidden;">
          <div style="background: linear-gradient(90deg, #093649, #0E7C86); padding: 20px 24px; color: #ffffff;">
            <h2 style="margin: 0; font-size: 20px;">Reset Your BuildMitra Password</h2>
            <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.9;">Account Security Notification</p>
          </div>
          <div style="padding: 24px; color: #1e293b;">
            <p style="margin-top: 0;">Hi <strong>${normalized.split('@')[0]}</strong>,</p>
            <p>We received a request to reset the password for your BuildMitra account (<strong>${normalized}</strong>). Click the button below to set a new password:</p>
            <div style="text-align: center; margin: 24px 0;">
              <a href="${resetLink}" style="display: inline-block; background: #0B4EA2; color: #ffffff; text-decoration: none; font-weight: 700; padding: 12px 26px; border-radius: 10px; font-size: 14px;">
                Reset Password
              </a>
            </div>
            <p style="font-size: 12px; color: #64748b; word-break: break-all;">Or open this link directly:<br/><a href="${resetLink}">${resetLink}</a></p>
            <p style="font-size: 12px; color: #64748b;">This link expires in 30 minutes. Once changed, you can log in immediately with your new password.</p>
          </div>
        </div>
      `
    });
    return res.status(200).json({ success: true, message: `Password reset link sent to ${normalized}` });
  } catch (err) {
    console.error('Vercel SMTP Forgot Password error:', err);
    return res.status(500).json({ error: `Failed to send reset link: ${err.message}` });
  }
}
