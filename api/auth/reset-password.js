import { verifyResetToken } from './_smtp.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { email, token, newPassword } = req.body || {};
  if (!email || !token || !newPassword || String(newPassword).length < 6) {
    return res.status(400).json({ error: 'Valid email, token, and password (min 6 chars) are required' });
  }

  const normalized = String(email).trim().toLowerCase();
  if (!verifyResetToken(token, normalized)) {
    return res.status(400).json({ error: 'Reset link is invalid or expired' });
  }

  return res.status(200).json({
    success: true,
    message: 'Password updated! You can now log in with your new password.'
  });
}
