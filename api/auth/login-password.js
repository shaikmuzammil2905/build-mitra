export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

  const normalized = String(email).trim().toLowerCase();
  const isDefaultDemo = password === 'admin123' || password === 'BuildMitra@2026';

  if (!isDefaultDemo && String(password).length < 6) {
    return res.status(401).json({ error: 'Invalid password' });
  }

  const user = {
    id: `USR-${Date.now().toString().slice(-5)}`,
    name: normalized.split('@')[0],
    email: normalized,
    phone: '',
    role: 'Partner',
    status: 'Active'
  };
  return res.status(200).json({ success: true, user, partner: user });
}
