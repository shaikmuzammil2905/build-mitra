import { verifyOtpToken } from './_smtp.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { email, otp, otpToken, role } = req.body || {};
  if (!email || !otp) {
    return res.status(400).json({ error: 'Email and OTP are required' });
  }

  const normalized = String(email).trim().toLowerCase();
  const isValid = otpToken ? verifyOtpToken(otpToken, normalized, otp) : false;

  if (!isValid) {
    return res.status(400).json({ error: 'Invalid or expired OTP' });
  }

  const user = {
    id: `USR-${Date.now().toString().slice(-5)}`,
    name: normalized.split('@')[0],
    email: normalized,
    phone: '',
    role: role || 'User',
    status: 'Active'
  };

  return res.status(200).json({ success: true, user, partner: role === 'partner' ? user : null });
}
