export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { email, name, role } = req.body || {};
  if (!email) return res.status(400).json({ error: 'Google email is required' });
  const normalized = String(email).trim().toLowerCase();
  const user = {
    id: `USR-${Date.now().toString().slice(-5)}`,
    name: name || normalized.split('@')[0],
    email: normalized,
    phone: '',
    role: role || 'Partner',
    status: 'Active'
  };
  return res.status(200).json({ success: true, user, partner: role === 'partner' ? user : null });
}
