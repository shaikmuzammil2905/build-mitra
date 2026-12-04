import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  X,
  ArrowRight,
  Mail,
  Lock,
  ChevronLeft,
  ChevronRight,
  Users,
  HardHat,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const navigate = useNavigate();
  const {
    authModalOpen,
    setAuthModalOpen,
    authStep,
    setAuthStep,
    loginUser
  } = useApp();

  const [selectedRole, setSelectedRole] = useState<'customer' | 'partner'>('partner');
  const [loginMode, setLoginMode] = useState<'otp' | 'password' | 'forgot'>('otp');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [otpToken, setOtpToken] = useState<string | undefined>(undefined);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [resendTimer, setResendTimer] = useState(30);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    let interval: any;
    if (authStep === 'otp' && resendTimer > 0) {
      interval = setInterval(() => setResendTimer(prev => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [authStep, resendTimer]);

  if (!authModalOpen) return null;

  const handleSendEmailOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !emailInput.includes('@')) {
      setStatusMsg({ type: 'error', text: 'Please enter a valid Gmail / email address.' });
      return;
    }
    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await api.sendEmailOtp(emailInput.trim());
      setOtpToken(res.otpToken);
      setResendTimer(30);
      setOtpDigits(['', '', '', '', '', '']);
      setAuthStep('otp');
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Could not send OTP. Check SMTP server.' });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmailOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length < 6) {
      setStatusMsg({ type: 'error', text: 'Enter the 6-digit OTP sent to your email.' });
      return;
    }
    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await api.verifyEmailOtp(emailInput.trim(), code, selectedRole, otpToken);
      loginUser(res.user?.phone || '+91 98765 43210', res.user?.name || emailInput.split('@')[0]);
      if (selectedRole === 'partner' || res.partner) {
        navigate('/partner/dashboard');
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Invalid or expired OTP' });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !passwordInput) {
      setStatusMsg({ type: 'error', text: 'Enter email and password.' });
      return;
    }
    setLoading(true);
    setStatusMsg(null);
    try {
      const savedPw = localStorage.getItem(`bm_pw_${emailInput.trim().toLowerCase()}`);
      if (savedPw && savedPw !== passwordInput) {
        setStatusMsg({ type: 'error', text: 'Incorrect password' });
        setLoading(false);
        return;
      }
      const res = await api.loginWithPassword(emailInput.trim(), passwordInput);
      loginUser(res.user?.phone || '+91 98765 43210', res.user?.name || emailInput.split('@')[0]);
      if (selectedRole === 'partner' || res.partner) {
        navigate('/partner/dashboard');
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Invalid credentials' });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !emailInput.includes('@')) {
      setStatusMsg({ type: 'error', text: 'Enter your registered Gmail / email address.' });
      return;
    }
    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await api.forgotPassword(emailInput.trim());
      setStatusMsg({ type: 'success', text: res.message || 'Password reset link sent to your email!' });
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to send reset link' });
    } finally {
      setLoading(false);
    }
  };

  const GOOGLE_CLIENT_ID =
    ((import.meta as any).env && (import.meta as any).env.VITE_GOOGLE_CLIENT_ID) ||
    '689417988967-3miocfa4oh2bhp67hhfttp3v65p3skb2.apps.googleusercontent.com';

  const handleGoogleContinue = async () => {
    setStatusMsg(null);
    const googleObj = (window as any).google;

    if (googleObj?.accounts?.oauth2) {
      setLoading(true);
      try {
        const tokenClient = googleObj.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: 'email profile openid',
          callback: async (tokenResponse: any) => {
            if (!tokenResponse?.access_token) {
              setStatusMsg({ type: 'error', text: 'Google sign-in was cancelled.' });
              setLoading(false);
              return;
            }
            try {
              const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
              });
              const profile = await userInfoRes.json();
              const gEmail = profile.email || 'google.user@gmail.com';
              const gName = profile.name || gEmail.split('@')[0];

              const res = await api.loginWithGoogle(gEmail, gName, selectedRole);
              loginUser(res.user?.phone || '+91 98765 43210', res.user?.name || gName);
              if (selectedRole === 'partner') navigate('/partner/dashboard');
            } catch (err: any) {
              setStatusMsg({ type: 'error', text: err.message || 'Google login failed' });
            } finally {
              setLoading(false);
            }
          },
          error_callback: () => {
            setStatusMsg({ type: 'error', text: 'Google sign-in popup blocked or closed.' });
            setLoading(false);
          }
        });
        tokenClient.requestAccessToken();
        return;
      } catch (err: any) {
        setStatusMsg({ type: 'error', text: err.message || 'Google SDK initialization error' });
        setLoading(false);
        return;
      }
    }

    setStatusMsg({ type: 'error', text: 'Google Sign-In script is still loading. Please try again in a second.' });
  };

  const handleDigitChange = (index: number, val: string) => {
    if (val.length > 1) val = val.slice(-1);
    const updated = [...otpDigits];
    updated[index] = val;
    setOtpDigits(updated);
    if (val && index < 5) {
      document.getElementById(`otp-input-${index + 1}`)?.focus();
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs">
      <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 max-h-[92dvh] overflow-y-auto">
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900 flex items-center justify-center"
        >
          <X className="w-4 h-4" />
        </button>

        {/* SCREEN 1: WELCOME (image copy 42.png Screen 1) */}
        {authStep === 'welcome' && (
          <div className="p-6 text-center space-y-4">
            <div className="pt-1 space-y-1">
              <img src="/assets/logo.png" alt="BuildMitra" className="h-12 mx-auto object-contain" />
              <p className="text-[11px] font-semibold text-slate-500 tracking-wide">
                Build &nbsp;|&nbsp; Renovate &nbsp;|&nbsp; Repair &nbsp;|&nbsp; Maintain
              </p>
            </div>

            <div className="relative rounded-2xl overflow-hidden h-36 bg-sky-50 border border-slate-200">
              <img src="/assets/admin_partner_banner.jpg" alt="BuildMitra" className="w-full h-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white to-transparent" />
            </div>

            <div className="space-y-1">
              <h2 className="text-lg font-black text-slate-900">
                Welcome to <span className="text-[#0B4EA2]">Build</span><span className="text-[#DC2626]">Mitra</span>
              </h2>
              <p className="text-[11px] text-slate-500">
                Your One-Stop Platform for Construction, Home Services & Property Solutions
              </p>
            </div>

            <div className="space-y-2.5 text-left">
              <button
                onClick={() => { setSelectedRole('customer'); setAuthStep('login'); }}
                className="w-full p-3 rounded-2xl border border-sky-200 bg-sky-50/70 hover:bg-sky-100/80 flex items-center justify-between transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-sky-100 text-[#0B4EA2] flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-slate-900">Customer</div>
                    <div className="text-[10px] text-slate-500">Find and hire verified professionals</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                onClick={() => { setSelectedRole('partner'); setAuthStep('login'); }}
                className="w-full p-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/80 flex items-center justify-between transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <HardHat className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-slate-900">Partner</div>
                    <div className="text-[10px] text-slate-500">Register as a service provider & grow</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <button
              onClick={() => setAuthStep('login')}
              className="w-full py-2.5 rounded-full bg-[#0B4EA2] hover:bg-[#093d80] text-white font-bold text-sm shadow-md"
            >
              Get Started
            </button>

            <div className="text-xs text-slate-600">
              Already have an account?{' '}
              <button onClick={() => setAuthStep('login')} className="text-[#0B4EA2] font-bold hover:underline">
                Login
              </button>
            </div>
          </div>
        )}

        {/* SCREEN 2: PARTNER / USER LOGIN WITH GMAIL OTP + PASSWORD + GOOGLE (image copy 42.png Screen 2) */}
        {authStep === 'login' && (
          <div className="p-6 space-y-4">
            <button onClick={() => { setStatusMsg(null); setAuthStep('welcome'); }} className="p-1.5 rounded-full hover:bg-slate-100 text-slate-600">
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="text-center space-y-1">
              <img src="/assets/logo.png" alt="BuildMitra" className="h-10 mx-auto object-contain" />
              <h2 className="text-lg font-black text-slate-900">
                {selectedRole === 'partner' ? 'Partner ' : ''}<span className="text-[#DC2626]">Login</span>
              </h2>
              <p className="text-[11px] text-slate-500">
                Access your BuildMitra {selectedRole === 'partner' ? 'Partner' : ''} account
              </p>
            </div>

            {/* Mode Toggle: Login with Email OTP | Login with Password */}
            <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-full text-xs font-bold">
              <button
                type="button"
                onClick={() => { setLoginMode('otp'); setStatusMsg(null); }}
                className={`py-2 rounded-full flex items-center justify-center gap-1.5 transition-all ${
                  loginMode === 'otp' ? 'bg-[#0B4EA2] text-white shadow-xs' : 'text-slate-600'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Login with OTP</span>
              </button>
              <button
                type="button"
                onClick={() => { setLoginMode('password'); setStatusMsg(null); }}
                className={`py-2 rounded-full flex items-center justify-center gap-1.5 transition-all ${
                  loginMode === 'password' || loginMode === 'forgot' ? 'bg-[#0B4EA2] text-white shadow-xs' : 'text-slate-600'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Login with Password</span>
              </button>
            </div>

            {statusMsg && (
              <div className={`p-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                statusMsg.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}>
                {statusMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                <span>{statusMsg.text}</span>
              </div>
            )}

            {/* Gmail / Email OTP Form (No phone number in OTP login) */}
            {loginMode === 'otp' && (
              <form onSubmit={handleSendEmailOtp} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Gmail / Email Address <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={emailInput}
                      onChange={e => setEmailInput(e.target.value)}
                      placeholder="Enter your Gmail address"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none focus:border-[#0B4EA2]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-full bg-[#0B4EA2] hover:bg-[#093d80] text-white font-bold text-xs shadow-md disabled:opacity-60"
                >
                  {loading ? 'Sending OTP...' : 'Send OTP'}
                </button>
              </form>
            )}

            {/* Password Login Form */}
            {loginMode === 'password' && (
              <form onSubmit={handlePasswordLogin} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={e => setEmailInput(e.target.value)}
                    placeholder="Enter your Gmail address"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none focus:border-[#0B4EA2]"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <label className="text-xs font-bold text-slate-700">Password *</label>
                    <button type="button" onClick={() => { setLoginMode('forgot'); setStatusMsg(null); }} className="text-[11px] font-bold text-[#0B4EA2] hover:underline">
                      Forgot Password?
                    </button>
                  </div>
                  <input
                    type="password"
                    required
                    value={passwordInput}
                    onChange={e => setPasswordInput(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none focus:border-[#0B4EA2]"
                  />
                </div>
                <button type="submit" disabled={loading} className="w-full py-2.5 rounded-full bg-[#0B4EA2] hover:bg-[#093d80] text-white font-bold text-xs shadow-md">
                  {loading ? 'Signing in...' : 'Login'}
                </button>
              </form>
            )}

            {/* Forgot Password Form (Sends real link via Nodemailer SMTP) */}
            {loginMode === 'forgot' && (
              <form onSubmit={handleForgotPassword} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Registered Gmail / Email *</label>
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={e => setEmailInput(e.target.value)}
                    placeholder="Enter your email to receive reset link"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none focus:border-[#0B4EA2]"
                  />
                </div>
                <button type="submit" disabled={loading} className="w-full py-2.5 rounded-full bg-[#0B4EA2] hover:bg-[#093d80] text-white font-bold text-xs shadow-md">
                  {loading ? 'Sending Reset Link...' : 'Send Reset Link to Email'}
                </button>
                <button type="button" onClick={() => setLoginMode('password')} className="w-full text-center text-[11px] font-bold text-slate-500 hover:text-slate-800">
                  Back to Password Login
                </button>
              </form>
            )}

            <div className="flex items-center gap-3 text-[11px] text-slate-400 font-bold">
              <div className="flex-1 h-px bg-slate-200" />
              <span>OR</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            {/* Continue with Google */}
            <button
              type="button"
              onClick={handleGoogleContinue}
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-full border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs flex items-center justify-center gap-2.5 shadow-2xs"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
                <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="text-center text-xs text-slate-600 pt-1">
              New to BuildMitra?{' '}
              <button
                type="button"
                onClick={() => { setAuthModalOpen(false); navigate('/partner/register'); }}
                className="text-[#0B4EA2] font-bold hover:underline"
              >
                Register as Partner
              </button>
            </div>
          </div>
        )}

        {/* SCREEN 3: EMAIL OTP VERIFICATION */}
        {authStep === 'otp' && (
          <div className="p-6 space-y-5">
            <button onClick={() => setAuthStep('login')} className="p-1.5 rounded-full hover:bg-slate-100 text-slate-600">
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="text-center space-y-1">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-sky-50 text-[#0B4EA2] flex items-center justify-center">
                <Mail className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-black text-slate-900">Verify Gmail OTP</h2>
              <p className="text-xs text-slate-500">
                Enter the 6-digit code sent to <strong className="text-slate-800">{emailInput}</strong>
              </p>
            </div>

            {statusMsg && (
              <div className="p-2.5 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 text-center">
                {statusMsg.text}
              </div>
            )}

            <form onSubmit={handleVerifyEmailOtp} className="space-y-4">
              <div className="grid grid-cols-6 gap-2">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    id={`otp-input-${idx}`}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleDigitChange(idx, e.target.value)}
                    className="w-full h-11 text-center text-base font-black border-2 border-slate-200 rounded-xl focus:border-[#0B4EA2] focus:outline-none bg-slate-50"
                  />
                ))}
              </div>

              <div className="text-center text-xs text-slate-500">
                {resendTimer > 0 ? (
                  <span>Resend OTP in 00:{resendTimer.toString().padStart(2, '0')}</span>
                ) : (
                  <button type="button" onClick={handleSendEmailOtp} className="text-[#0B4EA2] font-bold hover:underline">
                    Resend OTP
                  </button>
                )}
              </div>

              <button type="submit" disabled={loading} className="w-full py-2.5 rounded-full bg-[#0B4EA2] hover:bg-[#093d80] text-white font-bold text-xs flex items-center justify-center gap-1.5">
                <span>{loading ? 'Verifying...' : 'Verify & Continue'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
