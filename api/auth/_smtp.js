import nodemailer from 'nodemailer';
import crypto from 'crypto';

const getSecret = () => process.env.JWT_SECRET || process.env.SMTP_PASS || 'buildmitra_otp_secret_2026';

export const getTransporter = () => {
  const user = process.env.SMTP_USER || 'buildmitra12@gmail.com';
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  const port = Number(process.env.SMTP_PORT || 465);

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: { user, pass }
  });
};

export const sendMail = async ({ to, subject, html, text }) => {
  const fromName = process.env.SMTP_FROM_NAME || 'BuildMitra';
  const fromUser = process.env.SMTP_USER || 'buildmitra12@gmail.com';
  const transporter = getTransporter();

  return transporter.sendMail({
    from: `"${fromName}" <${fromUser}>`,
    to,
    subject,
    text: text || subject,
    html
  });
};

export const signOtpToken = (email, otp, expiresAt) => {
  const payload = `${email.toLowerCase()}|${otp}|${expiresAt}`;
  const sig = crypto.createHmac('sha256', getSecret()).update(payload).digest('hex');
  return Buffer.from(`${payload}|${sig}`).toString('base64url');
};

export const verifyOtpToken = (token, email, otp) => {
  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const [tokEmail, tokOtp, expStr, sig] = decoded.split('|');
    if (tokEmail !== email.toLowerCase() || tokOtp !== String(otp).trim()) return false;
    if (Date.now() > Number(expStr)) return false;
    const expected = crypto.createHmac('sha256', getSecret()).update(`${tokEmail}|${tokOtp}|${expStr}`).digest('hex');
    return sig === expected;
  } catch {
    return false;
  }
};

export const signResetToken = (email, expiresAt) => {
  const payload = `${email.toLowerCase()}|${expiresAt}`;
  const sig = crypto.createHmac('sha256', getSecret()).update(payload).digest('hex');
  return Buffer.from(`${payload}|${sig}`).toString('base64url');
};

export const verifyResetToken = (token, email) => {
  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const [tokEmail, expStr, sig] = decoded.split('|');
    if (tokEmail !== email.toLowerCase()) return false;
    if (Date.now() > Number(expStr)) return false;
    const expected = crypto.createHmac('sha256', getSecret()).update(`${tokEmail}|${expStr}`).digest('hex');
    return sig === expected;
  } catch {
    return false;
  }
};
