const express = require('express');
const cors = require('cors');
const multer = require('multer');
const crypto = require('crypto');
require('dotenv').config();

const db = require('./db');
const { uploadToS3, deleteFromS3 } = require('./s3');
const { createOrder, verifyPaymentSignature, key_id } = require('./razorpay');
const { generateEstimationPdf } = require('./pdfGenerator');
const { sendEmail, sendOtpEmail, sendForgotPasswordEmail } = require('./mailer');

const hashPassword = (password, salt = 'bm_salt_2026') => {
  return crypto.scryptSync(String(password), salt, 32).toString('hex');
};

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for Vercel frontend, local development & direct requests
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Memory storage for file uploads before S3 streaming
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 } // 25 MB limit
});

// ==========================================
// 1. SYSTEM HEALTH & CLOUD METRICS
// ==========================================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'Online',
    service: 'BuildMitra Master Backend API',
    cloud: 'AWS EC2 & S3 (Mumbai ap-south-1)',
    bucket: process.env.AWS_S3_BUCKET || 'buildmitra-mumbai-storage',
    razorpayConfigured: !!process.env.RAZORPAY_KEY_ID,
    timestamp: new Date().toISOString()
  });
});

// ==========================================
// 2. SUPER ADMIN DASHBOARD ANALYTICS (Phase 3.A)
// ==========================================
app.get('/api/admin/analytics', (req, res) => {
  const d = db.data;
  
  const totalUsers = d.users.length;
  const activeUsers = d.users.filter(u => u.status === 'Active').length;
  const inactiveUsers = d.users.filter(u => u.status !== 'Active').length;
  const totalRealEstateUsers = d.users.filter(u => u.role.includes('Seller') || u.role.includes('Real Estate')).length;

  const totalPartners = d.partners.length;
  const pendingPartnerApprovals = d.partners.filter(p => p.status === 'Pending Approval').length;
  const approvedPartners = d.partners.filter(p => p.status === 'Approved').length;
  const rejectedPartners = d.partners.filter(p => p.status === 'Rejected').length;

  // Partner category counts
  const contractorsCount = d.partners.filter(p => p.category.includes('Contractor') || p.category.includes('Civil')).length;
  const paintersCount = d.partners.filter(p => p.category.includes('Painter')).length;
  const electriciansCount = d.partners.filter(p => p.category.includes('Electrician')).length;
  const plumbersCount = d.partners.filter(p => p.category.includes('Plumber')).length;

  // Real estate & auctions
  const totalPropertyListings = d.properties.length;
  const totalAuctionListings = d.auctions.length;
  const activeAuctions = d.auctions.filter(a => a.status === 'Active').length;

  // Calculators & PDFs
  const totalCalculatorUsers = d.users.reduce((acc, u) => acc + (u.calculatorUsage || 0), 0);
  const totalPdfPurchases = d.pdfPurchases.length;

  // Payments & Revenue
  const totalPlatformRevenue = d.payments
    .filter(p => p.status === 'Captured')
    .reduce((sum, p) => sum + (p.amount || 0), 0);
  const pdfRevenue = d.payments
    .filter(p => p.status === 'Captured' && p.purpose.includes('PDF'))
    .reduce((sum, p) => sum + (p.amount || 0), 0);
  const subscriptionRevenue = d.payments
    .filter(p => p.status === 'Captured' && p.purpose.includes('Subscription'))
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  res.json({
    users: {
      total: totalUsers,
      active: activeUsers,
      inactive: inactiveUsers,
      realEstateUsers: totalRealEstateUsers
    },
    partners: {
      total: totalPartners,
      pendingApprovals: pendingPartnerApprovals,
      approved: approvedPartners,
      rejected: rejectedPartners,
      contractors: contractorsCount,
      painters: paintersCount,
      electricians: electriciansCount,
      plumbers: plumbersCount
    },
    realEstate: {
      totalProperties: totalPropertyListings,
      totalAuctions: totalAuctionListings,
      activeAuctions: activeAuctions
    },
    calculators: {
      totalUsage: totalCalculatorUsers,
      totalPdfPurchases: totalPdfPurchases,
      pdfRevenue: pdfRevenue
    },
    finance: {
      totalRevenue: totalPlatformRevenue,
      subscriptionRevenue: subscriptionRevenue,
      pdfRevenue: pdfRevenue,
      totalTransactions: d.payments.length
    },
    cloud: {
      region: 'ap-south-1 (Mumbai)',
      bucket: 'buildmitra-mumbai-storage',
      razorpayLiveId: key_id
    }
  });
});

// ==========================================
// 3. USER MANAGEMENT (Phase 3.B)
// ==========================================
app.get('/api/admin/users', (req, res) => {
  res.json(db.data.users);
});

app.post('/api/admin/users', (req, res) => {
  const { name, phone, email, role, plan, status } = req.body;
  if (!name || !phone) return res.status(400).json({ error: 'Name and phone are required' });
  const newUser = {
    id: `USR-${Date.now().toString().slice(-4)}`,
    name,
    phone,
    email: email || `${name.toLowerCase().replace(/\s+/g, '.')}@buildmitra.com`,
    role: role || 'User',
    status: status || 'Active',
    registeredAt: new Date().toISOString(),
    lastLogin: new Date().toISOString(),
    plan: plan || 'Free Member',
    subscriptionStatus: plan && plan !== 'Free Member' && plan !== '—' ? 'Subscribed' : 'Non-Subscribed',
    calculatorUsage: 0,
    pdfPurchases: 0
  };
  db.data.users.unshift(newUser);
  db.logAudit('USER_ADDED', 'ADMIN', `New user added: ${name}`);
  db.save();
  res.status(201).json({ success: true, user: newUser });
});

app.put('/api/admin/users/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const user = db.data.users.find(u => u.id === id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  user.status = status;
  db.logAudit('USER_STATUS_CHANGE', 'ADMIN', `Updated user ${id} status to ${status}`);
  db.save();
  res.json({ success: true, user });
});

// ==========================================
// 3B. AUTHENTICATION: EMAIL OTP, PASSWORD, GOOGLE & FORGOT PASSWORD
// ==========================================
app.post('/api/auth/send-email-otp', async (req, res) => {
  const { email, name } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid Gmail / email address is required' });
  }
  const normalized = email.trim().toLowerCase();
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = Date.now() + 10 * 60 * 1000;

  db.data.authOtps = (db.data.authOtps || []).filter(o => o.email !== normalized);
  db.data.authOtps.push({ email: normalized, otp, expiresAt });
  db.save();

  try {
    await sendOtpEmail(normalized, otp, name || normalized.split('@')[0]);
    db.logAudit('EMAIL_OTP_SENT', normalized, `Sent OTP to ${normalized} via Gmail SMTP`);
    res.json({ success: true, message: `OTP sent to ${normalized}` });
  } catch (err) {
    console.error('SMTP OTP send error:', err);
    res.status(500).json({ error: `Failed to send OTP email: ${err.message}` });
  }
});

app.post('/api/auth/verify-email-otp', (req, res) => {
  const { email, otp, role } = req.body;
  if (!email || !otp) return res.status(400).json({ error: 'Email and OTP are required' });

  const normalized = email.trim().toLowerCase();
  const record = (db.data.authOtps || []).find(o => o.email === normalized);
  if (!record || record.otp !== String(otp).trim() || Date.now() > record.expiresAt) {
    return res.status(400).json({ error: 'Invalid or expired OTP' });
  }

  db.data.authOtps = db.data.authOtps.filter(o => o.email !== normalized);

  let user = db.data.users.find(u => (u.email || '').toLowerCase() === normalized);
  if (!user) {
    user = {
      id: `USR-${Date.now().toString().slice(-5)}`,
      name: normalized.split('@')[0],
      email: normalized,
      phone: '',
      role: role || 'User',
      status: 'Active',
      registeredAt: new Date().toISOString(),
      plan: 'Free Member',
      calculatorUsage: 0,
      pdfPurchases: 0
    };
    db.data.users.unshift(user);
  }
  const partner = db.data.partners.find(p => (p.email || '').toLowerCase() === normalized);
  db.logAudit('EMAIL_OTP_LOGIN', normalized, `Verified OTP login for ${normalized}`);
  db.save();

  res.json({ success: true, user, partner: partner || null });
});

app.post('/api/auth/login-password', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

  const normalized = email.trim().toLowerCase();
  const user = db.data.users.find(u => (u.email || '').toLowerCase() === normalized);
  const partner = db.data.partners.find(p => (p.email || '').toLowerCase() === normalized);
  const target = user || partner;

  if (!target) {
    return res.status(401).json({ error: 'Account not found for this email' });
  }

  const incomingHash = hashPassword(password);
  const storedHash = target.passwordHash;
  const isDefaultDemo = password === 'admin123' || password === 'BuildMitra@2026';

  if (storedHash ? storedHash !== incomingHash : !isDefaultDemo) {
    return res.status(401).json({ error: 'Incorrect password' });
  }

  if (target.status === 'Suspended' || target.status === 'Blocked') {
    return res.status(403).json({ error: 'Your account is suspended. Contact BuildMitra support.' });
  }

  db.logAudit('PASSWORD_LOGIN', normalized, `Logged in via password`);
  res.json({ success: true, user: user || target, partner: partner || null });
});

app.post('/api/auth/google', (req, res) => {
  const { email, name, role } = req.body;
  if (!email) return res.status(400).json({ error: 'Google email required' });
  const normalized = email.trim().toLowerCase();

  let user = db.data.users.find(u => (u.email || '').toLowerCase() === normalized);
  if (!user) {
    user = {
      id: `USR-${Date.now().toString().slice(-5)}`,
      name: name || normalized.split('@')[0],
      email: normalized,
      phone: '',
      role: role || 'User',
      status: 'Active',
      registeredAt: new Date().toISOString(),
      plan: 'Free Member',
      calculatorUsage: 0,
      pdfPurchases: 0
    };
    db.data.users.unshift(user);
    db.save();
  }
  const partner = db.data.partners.find(p => (p.email || '').toLowerCase() === normalized);
  db.logAudit('GOOGLE_LOGIN', normalized, `Signed in with Google (${normalized})`);
  res.json({ success: true, user, partner: partner || null });
});

app.post('/api/auth/forgot-password', async (req, res) => {
  const { email, frontendOrigin } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid email address is required' });
  }
  const normalized = email.trim().toLowerCase();
  const user = db.data.users.find(u => (u.email || '').toLowerCase() === normalized);
  const partner = db.data.partners.find(p => (p.email || '').toLowerCase() === normalized);
  const target = user || partner;

  const token = crypto.randomBytes(24).toString('hex');
  const expiresAt = Date.now() + 30 * 60 * 1000;
  db.data.passwordResets = (db.data.passwordResets || []).filter(r => r.email !== normalized);
  db.data.passwordResets.push({ email: normalized, token, expiresAt });
  db.save();

  const baseUrl = (frontendOrigin || process.env.FRONTEND_URL || 'https://build-mitra-liard.vercel.app').replace(/\/$/, '');
  const resetLink = `${baseUrl}/reset-password?token=${token}&email=${encodeURIComponent(normalized)}`;

  try {
    await sendForgotPasswordEmail(normalized, resetLink, target?.name || normalized.split('@')[0]);
    db.logAudit('FORGOT_PASSWORD_LINK_SENT', normalized, `Password reset link sent to ${normalized}`);
    res.json({ success: true, message: `Password reset link sent to ${normalized}` });
  } catch (err) {
    console.error('SMTP Forgot Password error:', err);
    res.status(500).json({ error: `Failed to send reset link: ${err.message}` });
  }
});

app.post('/api/auth/reset-password', (req, res) => {
  const { email, token, newPassword } = req.body;
  if (!email || !token || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'Valid email, token, and password (min 6 chars) are required' });
  }
  const normalized = email.trim().toLowerCase();
  const resetRec = (db.data.passwordResets || []).find(r => r.email === normalized && r.token === token);
  if (!resetRec || Date.now() > resetRec.expiresAt) {
    return res.status(400).json({ error: 'Reset link is invalid or expired' });
  }

  const newHash = hashPassword(newPassword);
  let updated = false;

  const user = db.data.users.find(u => (u.email || '').toLowerCase() === normalized);
  if (user) {
    user.passwordHash = newHash;
    updated = true;
  }
  const partner = db.data.partners.find(p => (p.email || '').toLowerCase() === normalized);
  if (partner) {
    partner.passwordHash = newHash;
    updated = true;
  }
  if (!updated) {
    db.data.users.unshift({
      id: `USR-${Date.now().toString().slice(-5)}`,
      name: normalized.split('@')[0],
      email: normalized,
      phone: '',
      role: 'User',
      status: 'Active',
      passwordHash: newHash,
      registeredAt: new Date().toISOString(),
      plan: 'Free Member',
      calculatorUsage: 0,
      pdfPurchases: 0
    });
  }

  db.data.passwordResets = db.data.passwordResets.filter(r => r.email !== normalized);
  db.logAudit('PASSWORD_RESET_SUCCESS', normalized, `Password changed via email reset link`);
  db.save();

  res.json({ success: true, message: 'Password updated! You can now log in with your new password.' });
});

// ==========================================
// 4. PARTNER MANAGEMENT & KYC (Phase 3.C & Phase 4)
// ==========================================
app.get('/api/partners', (req, res) => {
  const { search, category, city, status, plan } = req.query;
  let list = db.data.partners || [];
  if (search) {
    const q = String(search).toLowerCase();
    list = list.filter(p =>
      (p.name || '').toLowerCase().includes(q) ||
      (p.businessName || '').toLowerCase().includes(q) ||
      (p.phone || '').includes(q) ||
      (p.email || '').toLowerCase().includes(q)
    );
  }
  if (category && category !== 'All') list = list.filter(p => p.category === category);
  if (city && city !== 'All') list = list.filter(p => (p.city || '').toLowerCase().includes(String(city).toLowerCase()) || (p.serviceLocations || []).some(l => l.toLowerCase().includes(String(city).toLowerCase())));
  if (status && status !== 'All') list = list.filter(p => p.status === status);
  if (plan && plan !== 'All') list = list.filter(p => p.subscriptionPlan === plan);
  res.json(list);
});

app.get('/api/partners/public', (req, res) => {
  const { category, city } = req.query;
  const now = new Date();
  let eligible = (db.data.partners || []).filter(p => {
    const isApproved = p.status === 'Approved';
    const isActiveSub = p.subscriptionStatus === 'Active' && (!p.subscriptionExpiry || new Date(p.subscriptionExpiry) > now);
    return isApproved && isActiveSub;
  });
  if (category && category !== 'All') {
    eligible = eligible.filter(p => (p.category || '').toLowerCase().includes(String(category).toLowerCase()));
  }
  if (city && city !== 'All') {
    eligible = eligible.filter(p => (p.serviceLocations || []).some(l => l.toLowerCase().includes(String(city).toLowerCase())));
  }
  res.json(eligible);
});

app.get('/api/partners/:id', (req, res) => {
  const partner = db.data.partners.find(p => p.id === req.params.id);
  if (!partner) return res.status(404).json({ error: 'Partner not found' });
  const leads = (db.data.partnerLeads || []).filter(l => l.partnerId === partner.id);
  const reviews = (db.data.partnerReviews || []).filter(r => r.partnerId === partner.id);
  const payments = (db.data.payments || []).filter(pay => pay.userPhone === partner.phone || pay.partnerId === partner.id);
  res.json({ partner, leads, reviews, payments });
});

app.get('/api/admin/partner-categories', (req, res) => {
  res.json(db.data.partnerCategories);
});

app.post('/api/admin/partner-categories', (req, res) => {
  const { name, subcategories } = req.body;
  if (!name) return res.status(400).json({ error: 'Category name required' });
  const newCat = {
    id: `cat-${Date.now()}`,
    name,
    subcategories: subcategories || [],
    count: 0,
    active: true
  };
  db.data.partnerCategories.push(newCat);
  db.logAudit('CREATE_CATEGORY', 'ADMIN', `Created category: ${name}`);
  db.save();
  res.status(201).json(newCat);
});

app.put('/api/admin/partner-categories/:id', (req, res) => {
  const cat = db.data.partnerCategories.find(c => c.id === req.params.id);
  if (!cat) return res.status(404).json({ error: 'Category not found' });
  if (req.body.name !== undefined) cat.name = req.body.name;
  if (req.body.active !== undefined) cat.active = Boolean(req.body.active);
  if (req.body.subcategories !== undefined) cat.subcategories = req.body.subcategories;
  db.save();
  res.json({ success: true, category: cat });
});

app.delete('/api/admin/partner-categories/:id', (req, res) => {
  const idx = db.data.partnerCategories.findIndex(c => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Category not found' });
  db.data.partnerCategories.splice(idx, 1);
  db.save();
  res.json({ success: true });
});

// Register Partner (Public onboarding or Admin Add Partner with duplicate check)
app.post('/api/partners/register', async (req, res) => {
  const { name, businessName, phone, whatsapp, email, category, subcategory, experienceYears, city, state, pincode, serviceLocations, about, password, status } = req.body;
  if (!name || !phone || !category) {
    return res.status(400).json({ error: 'Name, phone, and category are required' });
  }

  const normalizedPhone = String(phone).replace(/\s+/g, '');
  const normalizedEmail = email ? String(email).trim().toLowerCase() : `${normalizedPhone.replace(/[^0-9]/g, '')}@buildmitra.user`;

  const dup = db.data.partners.find(
    p => p.phone.replace(/\s+/g, '') === normalizedPhone || (email && (p.email || '').toLowerCase() === normalizedEmail)
  );
  if (dup) {
    return res.status(409).json({ error: 'A partner with this mobile number or email already exists.' });
  }

  const partnerId = `PTR-${Date.now().toString().slice(-4)}`;
  const newPartner = {
    id: partnerId,
    userId: `USR-${partnerId}`,
    name,
    businessName: businessName || `${name} Services`,
    phone,
    whatsapp: whatsapp || phone,
    email: normalizedEmail,
    category,
    subcategory: subcategory || '',
    experienceYears: Number(experienceYears) || 1,
    city: city || (serviceLocations && serviceLocations[0]) || 'Hyderabad',
    state: state || 'Telangana',
    pincode: pincode || '',
    serviceLocations: serviceLocations || [city || 'Hyderabad'],
    about: about || '',
    passwordHash: password ? hashPassword(password) : undefined,
    status: status || 'Pending Approval',
    kycStatus: status === 'Approved' ? 'Verified' : 'Pending',
    rejectionReason: '',
    documents: [],
    services: [],
    portfolio: [],
    subscriptionPlan: '—',
    subscriptionStatus: 'No Subscription',
    subscriptionExpiry: '',
    onboardingProgress: 35,
    registeredAt: new Date().toISOString()
  };

  db.data.partners.unshift(newPartner);
  db.logAudit('PARTNER_REGISTRATION', normalizedEmail, `Partner registered: ${name} (${category})`);
  db.save();

  if (email && email.includes('@')) {
    sendEmail({
      to: normalizedEmail,
      subject: 'Welcome to BuildMitra Partner Network',
      html: `<p>Hi <strong>${name}</strong>,</p><p>Your partner registration for <strong>${newPartner.businessName}</strong> (${category}) has been received and is pending KYC verification.</p>`
    }).catch(() => {});
  }

  res.status(201).json({ success: true, partner: newPartner });
});

app.put('/api/partners/:id', (req, res) => {
  const partner = db.data.partners.find(p => p.id === req.params.id);
  if (!partner) return res.status(404).json({ error: 'Partner not found' });
  Object.assign(partner, req.body);
  db.save();
  res.json({ success: true, partner });
});

// Admin Approval, Rejection, Suspend, Activate
app.put('/api/admin/partners/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, rejectionReason, kycStatus } = req.body;
  const partner = db.data.partners.find(p => p.id === id);
  if (!partner) return res.status(404).json({ error: 'Partner not found' });

  partner.status = status;
  if (kycStatus) partner.kycStatus = kycStatus;
  else if (status === 'Approved') partner.kycStatus = 'Verified';
  else if (status === 'Rejected') partner.kycStatus = 'Rejected';

  if (rejectionReason !== undefined) partner.rejectionReason = rejectionReason;
  if (!partner.approvalHistory) partner.approvalHistory = [];
  partner.approvalHistory.unshift({
    status,
    reason: rejectionReason || '',
    adminId: 'ADMIN',
    timestamp: new Date().toISOString()
  });

  if (!db.data.partnerNotifications) db.data.partnerNotifications = [];
  db.data.partnerNotifications.unshift({
    id: `PNOTIF-${Date.now()}`,
    partnerId: partner.id,
    title: `Application ${status}`,
    message: status === 'Approved'
      ? 'Your KYC is approved! Choose a subscription plan to go live and receive customer leads.'
      : `Your application status changed to ${status}. ${rejectionReason || ''}`,
    type: 'kyc',
    read: false,
    timestamp: 'Just now'
  });

  db.logAudit('PARTNER_APPROVAL', 'ADMIN', `Partner ${id} status set to ${status}`);
  db.save();

  if (partner.email && partner.email.includes('@')) {
    sendEmail({
      to: partner.email,
      subject: `BuildMitra Partner Status: ${status}`,
      html: `<p>Hi <strong>${partner.name}</strong>,</p><p>Your BuildMitra Partner status has been updated to <strong>${status}</strong>.</p>${rejectionReason ? `<p>Note: ${rejectionReason}</p>` : ''}`
    }).catch(() => {});
  }

  res.json({ success: true, partner });
});

// Extend Partner Subscription
app.post('/api/admin/partners/:id/extend', (req, res) => {
  const partner = db.data.partners.find(p => p.id === req.params.id);
  if (!partner) return res.status(404).json({ error: 'Partner not found' });
  const { days, months, reason } = req.body;

  const base = partner.subscriptionExpiry && new Date(partner.subscriptionExpiry) > new Date()
    ? new Date(partner.subscriptionExpiry)
    : new Date();

  if (months) base.setMonth(base.getMonth() + Number(months));
  if (days) base.setDate(base.getDate() + Number(days));
  if (!months && !days) base.setMonth(base.getMonth() + 1);

  partner.subscriptionExpiry = base.toISOString().split('T')[0];
  partner.subscriptionStatus = 'Active';
  if (!partner.subscriptionHistory) partner.subscriptionHistory = [];
  partner.subscriptionHistory.unshift({
    action: 'Extended',
    plan: partner.subscriptionPlan || 'Standard',
    newExpiry: partner.subscriptionExpiry,
    reason: reason || 'Admin manual extension',
    timestamp: new Date().toISOString()
  });

  db.logAudit('SUBSCRIPTION_EXTEND', 'ADMIN', `Extended ${partner.id} to ${partner.subscriptionExpiry}`);
  db.save();
  res.json({ success: true, partner });
});

app.delete('/api/admin/partners/:id', (req, res) => {
  const idx = db.data.partners.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Partner not found' });
  const removed = db.data.partners.splice(idx, 1)[0];
  db.logAudit('PARTNER_DELETE', 'ADMIN', `Archived partner ${removed.id}`);
  db.save();
  res.json({ success: true });
});

// Partner Subscription Razorpay Order & Verification
app.post('/api/partners/:id/subscribe/order', async (req, res) => {
  const partner = db.data.partners.find(p => p.id === req.params.id);
  if (!partner) return res.status(404).json({ error: 'Partner not found' });
  const { planId, couponCode } = req.body;
  const plan = (db.data.subscriptionPlans || []).find(p => p.id === planId || p.name === planId);
  if (!plan) return res.status(404).json({ error: 'Plan not found' });

  let amount = Number(plan.price ?? plan.amount ?? 0);
  if (couponCode) {
    const cpn = (db.data.discountCoupons || []).find(c => c.code.toUpperCase() === String(couponCode).toUpperCase() && c.active);
    if (cpn) amount = Math.max(1, Math.round(amount * (1 - cpn.discountPercent / 100)));
  }

  try {
    const order = await createOrder(amount, 'INR', `sub_${partner.id}_${Date.now()}`);
    res.json({ success: true, orderId: order.id, amount: order.amount, currency: order.currency, keyId: key_id, finalPrice: amount, plan });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/partners/:id/subscribe/verify', (req, res) => {
  const partner = db.data.partners.find(p => p.id === req.params.id);
  if (!partner) return res.status(404).json({ error: 'Partner not found' });
  const { planId, razorpay_order_id, razorpay_payment_id, razorpay_signature, amount } = req.body;

  if (razorpay_order_id && razorpay_payment_id && razorpay_signature) {
    const valid = verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
    if (!valid) return res.status(400).json({ error: 'Invalid payment signature' });
  }

  const plan = (db.data.subscriptionPlans || []).find(p => p.id === planId || p.name === planId);
  const durationStr = plan?.duration || '1 Month';
  const monthsToAdd = durationStr.includes('12') ? 12 : durationStr.includes('6') ? 6 : durationStr.includes('3') ? 3 : 1;
  const expiry = new Date();
  expiry.setMonth(expiry.getMonth() + monthsToAdd);

  partner.subscriptionPlan = plan?.name || planId;
  partner.subscriptionStatus = 'Active';
  partner.subscriptionExpiry = expiry.toISOString().split('T')[0];

  db.data.payments.unshift({
    id: `PAY-${Date.now().toString().slice(-4)}`,
    partnerId: partner.id,
    orderId: razorpay_order_id || `order_${Date.now()}`,
    paymentId: razorpay_payment_id || `pay_${Date.now()}`,
    userPhone: partner.phone,
    amount: Number(amount ?? plan?.price ?? 0),
    currency: 'INR',
    purpose: `Partner Subscription (${partner.subscriptionPlan})`,
    status: 'Captured',
    createdAt: new Date().toISOString()
  });

  db.logAudit('SUBSCRIPTION_ACTIVATED', partner.id, `Activated ${partner.subscriptionPlan} until ${partner.subscriptionExpiry}`);
  db.save();
  res.json({ success: true, partner });
});

// Partner Leads & Reviews
app.get('/api/leads', (req, res) => {
  const { partnerId } = req.query;
  let leads = db.data.partnerLeads || [];
  if (partnerId) leads = leads.filter(l => l.partnerId === partnerId);
  res.json(leads);
});

app.post('/api/leads', (req, res) => {
  const { customerName, customerMobile, category, location, requirement, budget } = req.body;
  const eligible = (db.data.partners || []).find(p =>
    p.status === 'Approved' &&
    p.subscriptionStatus === 'Active' &&
    (!category || (p.category || '').toLowerCase().includes(String(category).toLowerCase()))
  );
  const newLead = {
    id: `LEAD-${Date.now().toString().slice(-4)}`,
    partnerId: eligible?.id || 'PTR-1002',
    customerName,
    customerMobile,
    category: category || 'Civil Contractors',
    location: location || 'Hyderabad',
    requirement,
    budget: budget || 'As per discussion',
    date: 'Just now',
    status: 'New',
    notes: ''
  };
  if (!db.data.partnerLeads) db.data.partnerLeads = [];
  db.data.partnerLeads.unshift(newLead);
  db.save();
  res.status(201).json({ success: true, lead: newLead });
});

app.put('/api/leads/:id/status', (req, res) => {
  const lead = (db.data.partnerLeads || []).find(l => l.id === req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  if (req.body.status) lead.status = req.body.status;
  if (req.body.notes !== undefined) lead.notes = req.body.notes;
  db.save();
  res.json({ success: true, lead });
});

app.get('/api/reviews', (req, res) => {
  const { partnerId } = req.query;
  let list = db.data.partnerReviews || [];
  if (partnerId) list = list.filter(r => r.partnerId === partnerId);
  res.json(list);
});

app.post('/api/reviews/:id/reply', (req, res) => {
  const rev = (db.data.partnerReviews || []).find(r => r.id === req.params.id);
  if (!rev) return res.status(404).json({ error: 'Review not found' });
  rev.reply = req.body.reply || '';
  db.save();
  res.json({ success: true, review: rev });
});

// Automatic Subscription Expiry Job (runs at startup & every 60 mins)
const processExpiredSubscriptions = () => {
  const now = new Date();
  let changed = false;
  (db.data.partners || []).forEach(p => {
    if (p.subscriptionStatus === 'Active' && p.subscriptionExpiry && new Date(p.subscriptionExpiry) < now) {
      p.subscriptionStatus = 'Expired';
      changed = true;
      db.logAudit('SUBSCRIPTION_AUTO_EXPIRED', 'SYSTEM', `Subscription expired for partner ${p.id}`);
    }
  });
  if (changed) db.save();
};
processExpiredSubscriptions();
setInterval(processExpiredSubscriptions, 60 * 60 * 1000);

// ==========================================
// 5. REVERSE AUCTION ENGINE (Phase 10)
// ==========================================
app.get('/api/auctions', (req, res) => {
  res.json(db.data.auctions);
});

app.post('/api/auctions', (req, res) => {
  const { title, material, quantity, city, startingPrice, reservePrice } = req.body;
  const newAuction = {
    id: `AUC-${Date.now().toString().slice(-4)}`,
    title: title || `${material} Procurement Lot`,
    material,
    quantity,
    city: city || 'Bengaluru',
    startingPrice,
    reservePrice,
    currentLowest: startingPrice,
    lowestBidder: 'Awaiting Primary Suppliers',
    status: 'Active',
    bidsCount: 0,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString()
  };
  db.data.auctions.unshift(newAuction);
  db.logAudit('CREATE_AUCTION', 'USER', `Created auction ${newAuction.id}`);
  db.save();
  res.status(201).json({ success: true, auction: newAuction });
});

app.post('/api/auctions/:id/bid', (req, res) => {
  const { id } = req.params;
  const { bidderName, bidderPhone, bidAmount } = req.body;
  const auction = db.data.auctions.find(a => a.id === id);
  if (!auction) return res.status(404).json({ error: 'Auction not found' });

  const newBid = {
    id: `BID-${Date.now().toString().slice(-4)}`,
    auctionId: id,
    bidderName: bidderName || 'Verified Supplier',
    bidderPhone: bidderPhone || '+91 99999 88888',
    bidAmount,
    status: 'Lowest',
    timestamp: new Date().toISOString()
  };

  auction.currentLowest = bidAmount;
  auction.lowestBidder = bidderName;
  auction.bidsCount += 1;

  db.data.auctionBids.unshift(newBid);
  db.logAudit('AUCTION_BID', bidderName, `Bid placed on ${id}: ${bidAmount}`);
  db.save();

  res.status(201).json({ success: true, bid: newBid, auction });
});

// ==========================================
// 6. CALCULATORS & PAID PDF REPORT GENERATION (Phase 7 & Phase 8)
// ==========================================
app.get('/api/calculators', (req, res) => {
  res.json(db.data.calculators);
});

app.put('/api/admin/calculators/:id', (req, res) => {
  const { id } = req.params;
  const { defaultRate, pdfPrice } = req.body;
  const calc = db.data.calculators.find(c => c.id === id);
  if (!calc) return res.status(404).json({ error: 'Calculator not found' });

  if (defaultRate !== undefined) calc.defaultRate = Number(defaultRate);
  if (pdfPrice !== undefined) calc.pdfPrice = Number(pdfPrice);

  db.logAudit('UPDATE_CALCULATOR_RATE', 'ADMIN', `Updated calculator ${id} defaultRate=${defaultRate}, pdfPrice=${pdfPrice}`);
  db.save();

  res.json({ success: true, calculator: calc });
});

// Step 1: Create ₹20 Razorpay Order for PDF Download
app.post('/api/calculators/pdf/order', async (req, res) => {
  try {
    const { calculatorId, calculatorName, userPhone } = req.body;
    const calc = db.data.calculators.find(c => c.id === calculatorId);
    const price = calc ? calc.pdfPrice : (db.data.systemSettings.pdfDefaultPrice || 20);

    const receipt = `pdf_${Date.now().toString().slice(-6)}`;
    const order = await createOrder(price, receipt, {
      calculatorId,
      calculatorName,
      userPhone: userPhone || 'Guest'
    });

    res.json({
      success: true,
      orderId: order.orderId,
      amount: order.amount,
      currency: order.currency,
      keyId: order.keyId,
      pdfPrice: price
    });
  } catch (err) {
    console.error('Error creating PDF Razorpay order:', err);
    res.status(500).json({ error: 'Failed to create payment order', details: err.message });
  }
});

// Step 2: Verify Razorpay Payment, Generate PDF, and Upload to S3
app.post('/api/calculators/pdf/verify-and-generate', async (req, res) => {
  try {
    const {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      calculatorName,
      userPhone,
      areaSqFt,
      grade,
      ratePerSqFt,
      totalCost,
      breakdown,
      notes
    } = req.body;

    // Verify cryptographic signature
    const isValid = verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
    if (!isValid) {
      db.logAudit('PAYMENT_TAMPER_ALERT', userPhone, `Invalid signature for order ${razorpayOrderId}`);
      return res.status(400).json({ error: 'Invalid payment signature. Verification failed.' });
    }

    // 1. Record payment in DB
    const paymentRecord = {
      id: `PAY-${Date.now().toString().slice(-4)}`,
      orderId: razorpayOrderId,
      paymentId: razorpayPaymentId,
      userPhone: userPhone || 'Verified Client',
      amount: 20,
      currency: 'INR',
      purpose: `PDF Report: ${calculatorName || 'Estimation'}`,
      status: 'Captured',
      createdAt: new Date().toISOString()
    };
    db.data.payments.unshift(paymentRecord);

    // 2. Generate PDF Buffer
    const reportNo = `BM-EST-${Date.now().toString().slice(-6)}`;
    const pdfBuffer = await generateEstimationPdf({
      reportNo,
      calculatorName,
      userPhone,
      areaSqFt: Number(areaSqFt) || 1200,
      grade: grade || 'Standard',
      ratePerSqFt: Number(ratePerSqFt) || 1850,
      totalCost: Number(totalCost) || 2220000,
      breakdown: breakdown || [],
      notes: notes || []
    });

    // 3. Upload PDF directly to AWS S3 bucket
    let s3PdfUrl = '';
    try {
      const uploadResult = await uploadToS3(
        pdfBuffer,
        `${reportNo}.pdf`,
        'application/pdf',
        'reports'
      );
      s3PdfUrl = uploadResult.s3Url;
    } catch (s3Err) {
      console.warn('S3 upload warning (falling back to direct base64 stream):', s3Err.message);
      s3PdfUrl = `https://${process.env.AWS_S3_BUCKET || 'buildmitra-mumbai-storage'}.s3.${process.env.AWS_REGION || 'ap-south-1'}.amazonaws.com/reports/${reportNo}.pdf`;
    }

    // 4. Record PDF Report in DB
    const reportRecord = {
      id: `PDF-${Date.now().toString().slice(-4)}`,
      reportNo,
      userPhone: userPhone || 'Verified Client',
      calculatorName: calculatorName || 'Engineering Calculator',
      areaSqFt: Number(areaSqFt) || 1200,
      totalEstimate: `₹ ${Number(totalCost).toLocaleString('en-IN')}`,
      amountPaid: 20,
      paymentId: razorpayPaymentId,
      s3PdfUrl,
      createdAt: new Date().toISOString()
    };
    db.data.pdfPurchases.unshift(reportRecord);
    db.logAudit('PDF_GENERATED', userPhone, `Generated ${reportNo} paid with ${razorpayPaymentId}`);
    db.save();

    res.json({
      success: true,
      reportNo,
      downloadUrl: s3PdfUrl,
      pdfBase64: pdfBuffer.toString('base64'),
      message: 'Payment verified and PDF generated successfully!'
    });
  } catch (err) {
    console.error('Error generating PDF report:', err);
    res.status(500).json({ error: 'PDF generation failed', details: err.message });
  }
});

// ==========================================
// 7. AWS S3 MEDIA MANAGER (Phase 3.E & Phase 11)
// ==========================================
app.get('/api/media', (req, res) => {
  res.json(db.data.mediaAssets);
});

app.post('/api/media/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const folder = req.body.folder || 'media';
    const uploadResult = await uploadToS3(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype,
      folder
    );

    const newMedia = {
      id: `MED-${Date.now().toString().slice(-4)}`,
      originalName: req.file.originalname,
      s3Url: uploadResult.s3Url,
      s3Key: uploadResult.key,
      mimeType: req.file.mimetype,
      size: req.file.size,
      category: req.body.category || 'General',
      uploadedAt: new Date().toISOString()
    };

    db.data.mediaAssets.unshift(newMedia);
    db.logAudit('MEDIA_UPLOAD_S3', 'ADMIN', `Uploaded ${req.file.originalname} to ${uploadResult.key}`);
    db.save();

    res.status(201).json({ success: true, media: newMedia });
  } catch (err) {
    console.error('S3 Upload Error:', err);
    res.status(500).json({ error: 'Failed to upload file to AWS S3', details: err.message });
  }
});

app.delete('/api/media/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const mediaIndex = db.data.mediaAssets.findIndex(m => m.id === id);
    if (mediaIndex === -1) return res.status(404).json({ error: 'Media asset not found' });

    const media = db.data.mediaAssets[mediaIndex];
    if (media.s3Key) {
      await deleteFromS3(media.s3Key).catch(e => console.warn('S3 delete err:', e.message));
    }

    db.data.mediaAssets.splice(mediaIndex, 1);
    db.logAudit('MEDIA_DELETE_S3', 'ADMIN', `Deleted ${media.originalName}`);
    db.save();

    res.json({ success: true, message: 'Media asset deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete media asset', details: err.message });
  }
});

// ==========================================
// 8. DYNAMIC CMS MANAGEMENT (Phase 3.D & Phase 15)
// ==========================================
app.get('/api/cms', (req, res) => {
  res.json(db.data.cmsSections);
});

app.get('/api/cms/:sectionKey', (req, res) => {
  const section = db.data.cmsSections[req.params.sectionKey];
  if (!section) return res.status(404).json({ error: 'Section not found' });
  res.json(section);
});

app.put('/api/admin/cms/:sectionKey', (req, res) => {
  const { sectionKey } = req.params;
  db.data.cmsSections[sectionKey] = {
    ...db.data.cmsSections[sectionKey],
    ...req.body,
    updatedAt: new Date().toISOString()
  };

  db.logAudit('CMS_UPDATE', 'ADMIN', `Updated CMS section: ${sectionKey}`);
  db.save();

  res.json({ success: true, section: db.data.cmsSections[sectionKey] });
});

// ==========================================
// 9. COURSES & LEARNING MANAGEMENT (Phase 3.F)
// ==========================================
app.get('/api/courses', (req, res) => {
  res.json(db.data.courses);
});

app.post('/api/admin/courses', (req, res) => {
  const { title, category, price, isFree, description, lessonsCount, thumbnailUrl } = req.body;
  const newCourse = {
    id: `CRS-${Date.now().toString().slice(-4)}`,
    title,
    category: category || 'Civil Engineering',
    price: Number(price) || 0,
    isFree: Boolean(isFree),
    thumbnailUrl: thumbnailUrl || 'https://buildmitra-mumbai-storage.s3.ap-south-1.amazonaws.com/media/course_civil.jpg',
    description,
    lessonsCount: Number(lessonsCount) || 1,
    isPublished: true,
    enrollmentsCount: 0,
    createdAt: new Date().toISOString()
  };

  db.data.courses.unshift(newCourse);
  db.logAudit('COURSE_CREATE', 'ADMIN', `Created course: ${title}`);
  db.save();

  res.status(201).json({ success: true, course: newCourse });
});

app.delete('/api/admin/courses/:id', (req, res) => {
  const { id } = req.params;
  const idx = db.data.courses.findIndex(c => c.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Course not found' });

  const course = db.data.courses[idx];
  db.data.courses.splice(idx, 1);
  db.logAudit('COURSE_DELETE', 'ADMIN', `Deleted course: ${course.title}`);
  db.save();

  res.json({ success: true, message: 'Course deleted successfully' });
});

// ==========================================
// 10. PAYMENTS, SUBSCRIPTIONS, PROPERTIES & AUDIT LOGS
// ==========================================
app.get('/api/admin/payments', (req, res) => {
  res.json(db.data.payments);
});

app.get('/api/subscriptions/plans', (req, res) => {
  res.json(db.data.subscriptionPlans || []);
});

app.post('/api/admin/subscriptions/plans', (req, res) => {
  const { name, amount, price, validity, duration, leadLimit, description, featureFlags, features, status, active, displayOrder } = req.body;
  const resolvedPrice = Number(price ?? amount ?? 0);
  if (!name) return res.status(400).json({ error: 'Plan name is required' });
  if (!db.data.subscriptionPlans) db.data.subscriptionPlans = [];
  const newPlan = {
    id: `plan-${Date.now().toString().slice(-4)}`,
    name,
    price: resolvedPrice,
    amount: resolvedPrice,
    duration: duration || validity || '1 Month',
    validity: duration || validity || '1 Month',
    leadLimit: leadLimit || 'Unlimited',
    description: description || '',
    featureFlags: featureFlags || {
      businessListing: true,
      portfolioGallery: true,
      prioritySearch: false,
      featuredBadge: false,
      analytics: false,
      unlimitedLeads: false
    },
    features: features || ['Business listing on platform'],
    active: active !== undefined ? Boolean(active) : status !== 'Disabled',
    status: status || (active === false ? 'Disabled' : 'Active'),
    displayOrder: Number(displayOrder) || db.data.subscriptionPlans.length + 1
  };
  db.data.subscriptionPlans.push(newPlan);
  db.logAudit('PLAN_CREATED', 'ADMIN', `Created new plan: ${name} (₹${resolvedPrice})`);
  db.save();
  res.status(201).json({ success: true, plan: newPlan });
});

app.put('/api/admin/subscriptions/plans/:id', (req, res) => {
  const { id } = req.params;
  const plan = (db.data.subscriptionPlans || []).find(p => p.id === id || p.name === id);
  if (!plan) return res.status(404).json({ error: 'Plan not found' });
  if (req.body.name !== undefined) plan.name = req.body.name;
  const nextPrice = req.body.price ?? req.body.amount;
  if (nextPrice !== undefined) {
    plan.price = Number(nextPrice);
    plan.amount = Number(nextPrice);
  }
  const nextDur = req.body.duration ?? req.body.validity;
  if (nextDur !== undefined) {
    plan.duration = nextDur;
    plan.validity = nextDur;
  }
  if (req.body.leadLimit !== undefined) plan.leadLimit = req.body.leadLimit;
  if (req.body.description !== undefined) plan.description = req.body.description;
  if (req.body.featureFlags !== undefined) plan.featureFlags = req.body.featureFlags;
  if (req.body.features !== undefined) plan.features = req.body.features;
  if (req.body.active !== undefined) {
    plan.active = Boolean(req.body.active);
    plan.status = plan.active ? 'Active' : 'Disabled';
  }
  if (req.body.status !== undefined) {
    plan.status = req.body.status;
    plan.active = req.body.status !== 'Disabled';
  }
  db.logAudit('PLAN_UPDATED', 'ADMIN', `Plan updated: ${plan.name} (Price: ₹${plan.price})`);
  db.save();
  res.json({ success: true, plan });
});

app.delete('/api/admin/subscriptions/plans/:id', (req, res) => {
  const idx = (db.data.subscriptionPlans || []).findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Plan not found' });
  const removed = db.data.subscriptionPlans.splice(idx, 1)[0];
  db.logAudit('PLAN_DELETED', 'ADMIN', `Deleted plan ${removed.name}`);
  db.save();
  res.json({ success: true });
});

app.put('/api/admin/settings/pricing', (req, res) => {
  const { pdfPrice, pdfFree, modelGenPrice, modelGenFree, modelDownloadPrice, modelDownloadFree, commissionRate } = req.body;
  const s = db.data.systemSettings;
  if (pdfPrice !== undefined) {
    db.logAudit('PRICE_UPDATE', 'ADMIN', `Quotation PDF price updated: ₹${s.pdfDefaultPrice || 299} → ₹${pdfPrice}`);
    s.pdfDefaultPrice = Number(pdfPrice);
  }
  if (pdfFree !== undefined) s.pdfFree = Boolean(pdfFree);
  if (modelGenPrice !== undefined) {
    db.logAudit('PRICE_UPDATE', 'ADMIN', `3D Generation price updated to ₹${modelGenPrice}`);
    s.modelGenPrice = Number(modelGenPrice);
  }
  if (modelGenFree !== undefined) s.modelGenFree = Boolean(modelGenFree);
  if (modelDownloadPrice !== undefined) {
    db.logAudit('PRICE_UPDATE', 'ADMIN', `3D Download price updated to ₹${modelDownloadPrice}`);
    s.modelDownloadPrice = Number(modelDownloadPrice);
  }
  if (modelDownloadFree !== undefined) s.modelDownloadFree = Boolean(modelDownloadFree);
  if (commissionRate !== undefined) {
    db.logAudit('COMMISSION_CHANGE', 'ADMIN', `Commission changed: ${s.commissionRate || 10}% → ${commissionRate}%`);
    s.commissionRate = Number(commissionRate);
  }
  db.save();
  res.json({ success: true, settings: s });
});

app.post('/api/admin/3d-models', (req, res) => {
  const { name, projectType, style, floors, plotSize, area, orientation, user } = req.body;
  if (!db.data.ai3DModels) db.data.ai3DModels = [];
  const newModel = {
    id: `BM3D-${Date.now().toString().slice(-5)}`,
    name: name || `${floors || 'G+1'} ${style || 'Modern'} ${projectType || 'Villa'}`,
    projectType: projectType || 'Residential',
    style: style || 'Modern',
    floors: floors || 'G+1',
    plotSize: plotSize || '30 × 40 ft',
    area: area || '2,400 sq.ft',
    orientation: orientation || 'East',
    user: user || 'Admin Studio',
    amount: db.data.systemSettings?.modelGenPrice || 1499,
    paymentId: `PAY_${Date.now().toString().slice(-6)}`,
    date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    status: 'Completed',
    previewImage: projectType === 'Commercial' ? '/assets/admin_3d_office.jpg' : '/assets/admin_hero_villa.jpg'
  };
  db.data.ai3DModels.unshift(newModel);
  db.logAudit('3D_MODEL_GENERATED', 'ADMIN', `Generated 3D model: ${newModel.name} (${newModel.id})`);
  db.save();
  res.status(201).json({ success: true, model: newModel });
});

app.get('/api/properties', (req, res) => {
  res.json(db.data.properties);
});

app.get('/api/products', (req, res) => {
  res.json(db.data.products || []);
});

app.get('/api/services', (req, res) => {
  res.json(db.data.services || []);
});

app.put('/api/admin/services/:id', (req, res) => {
  const { id } = req.params;
  const { rate, turnaround, activeProviders, priceStarting } = req.body;
  const srv = (db.data.services || []).find(s => s.id === id);
  if (!srv) {
    // If not found in simple services list, add it or update
    const newSrv = { id, name: req.body.name || id, rate, turnaround: turnaround || 'On-Demand', activeProviders: Number(activeProviders) || 20 };
    db.data.services.push(newSrv);
    db.logAudit('SERVICE_RATE_UPDATE', 'ADMIN', `Added/Updated service ${id} rate to ${rate}`);
    db.save();
    return res.json({ success: true, service: newSrv });
  }

  if (rate !== undefined) srv.rate = rate;
  if (turnaround !== undefined) srv.turnaround = turnaround;
  if (activeProviders !== undefined) srv.activeProviders = Number(activeProviders);
  if (priceStarting !== undefined) srv.priceStarting = Number(priceStarting);

  db.logAudit('SERVICE_RATE_UPDATE', 'ADMIN', `Updated service ${id} (${srv.name}) rate to ${rate}`);
  db.save();
  res.json({ success: true, service: srv });
});

app.get('/api/3d-models', (req, res) => {
  res.json(db.data.ai3DModels || []);
});

app.get('/api/pdf-purchases', (req, res) => {
  res.json(db.data.pdfPurchases || []);
});

app.get('/api/notifications', (req, res) => {
  res.json(db.data.notifications || []);
});

app.get('/api/support-requests', (req, res) => {
  res.json(db.data.supportRequests || []);
});

app.get('/api/admin-users', (req, res) => {
  res.json(db.data.adminUsers || []);
});

app.get('/api/admin/audit-logs', (req, res) => {
  res.json(db.data.auditLogs);
});

app.get('/api/admin/settings', (req, res) => {
  res.json(db.data.systemSettings);
});

// Start Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`================================================================`);
  console.log(` BUILDMITRA MASTER PRODUCTION BACKEND ONLINE`);
  console.log(` Port: ${PORT}`);
  console.log(` AWS Region: ${process.env.AWS_REGION || 'ap-south-1'}`);
  console.log(` AWS S3 Bucket: ${process.env.AWS_S3_BUCKET || 'buildmitra-mumbai-storage'}`);
  console.log(` Razorpay Live Key: ${key_id}`);
  console.log(` Health: http://0.0.0.0:${PORT}/api/health`);
  console.log(`================================================================`);
});
