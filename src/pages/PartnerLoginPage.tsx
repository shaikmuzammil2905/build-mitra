import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Briefcase,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';

export default function PartnerLoginPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { loginUser } = useApp();

  const initialView = searchParams.get('view') === 'welcome' ? 'welcome' : 'login';
  const [view, setView] = useState<'login' | 'welcome' | 'forgot'>(initialView);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');

  const switchView = (next: 'login' | 'welcome' | 'forgot') => {
    setError('');
    setForgotSuccess('');
    setView(next);
    if (next === 'welcome') {
      setSearchParams({ view: 'welcome' });
    } else {
      setSearchParams({});
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Please enter your email / mobile number and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.loginWithPassword(identifier.trim(), password);
      if (res.user) {
        loginUser(res.user.phone || identifier.trim(), res.user.name || 'Partner');
      }
      if (rememberMe) {
        localStorage.setItem('bm_partner_remember', identifier.trim());
      }
      navigate('/partner/dashboard');
    } catch (err: any) {
      setError(err?.message || 'Invalid credentials. Please check your email/mobile and password.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setForgotSuccess('');
    if (!identifier.trim() || !identifier.includes('@')) {
      setError('Please enter your registered email address to receive the reset link.');
      return;
    }
    setLoading(true);
    try {
      await api.forgotPassword(identifier.trim());
      setForgotSuccess(`Password reset link sent to ${identifier.trim()}. Please check your inbox.`);
    } catch (err: any) {
      setError(err?.message || 'Failed to send password reset link. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F5F9] flex flex-col items-center justify-center px-4 py-6 sm:py-10">
      <div className="w-full max-w-[440px] bg-white rounded-[28px] shadow-[0_12px_40px_rgba(15,23,42,0.08)] border border-slate-100 overflow-hidden">
        {/* Top Brand Header */}
        <div className="px-6 pt-5 pb-4 flex items-center justify-between border-b border-slate-100">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2 focus:outline-none"
          >
            <img
              src="/assets/logo.png"
              alt="BuildMitra"
              className="h-8 w-auto object-contain"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
            <span className="font-extrabold text-lg tracking-tight text-[#1E3A8A]">
              BUILD<span className="text-[#EF4444]">MITRA</span>
            </span>
          </button>
          <span className="px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-semibold border border-blue-100">
            Partner App
          </span>
        </div>

        {view === 'login' && (
          <div className="p-6 space-y-5">
            {/* Hero Image Card */}
            <div className="rounded-2xl overflow-hidden border border-slate-100 bg-slate-50 aspect-[16/9]">
              <img
                src="/assets/admin_partner_banner.jpg"
                alt="BuildMitra Construction Partners"
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Partner Login
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Sign in to manage your services, customer leads & subscription.
              </p>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email / Mobile Number
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Enter email or 10-digit mobile"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/60 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#2563EB] transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-11 py-3 rounded-xl border border-slate-200 bg-slate-50/60 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#2563EB] transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                  />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => switchView('forgot')}
                  className="font-semibold text-[#2563EB] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white font-bold text-sm shadow-sm shadow-blue-600/20 flex items-center justify-center gap-2 transition"
              >
                <ArrowRight className="w-4 h-4" />
                <span>{loading ? 'Signing in...' : 'Login'}</span>
              </button>
            </form>

            <div className="pt-2 border-t border-slate-100 text-center space-y-3">
              <p className="text-xs text-slate-500">New to BuildMitra?</p>
              <button
                type="button"
                onClick={() => switchView('welcome')}
                className="w-full py-3 rounded-xl border-2 border-[#2563EB]/20 bg-blue-50/50 hover:bg-blue-50 text-[#2563EB] font-bold text-sm transition"
              >
                Create Partner Account
              </button>
            </div>
          </div>
        )}

        {view === 'forgot' && (
          <div className="p-6 space-y-5">
            <button
              type="button"
              onClick={() => switchView('login')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Login
            </button>

            <div>
              <h1 className="text-xl font-extrabold text-slate-900">Reset Partner Password</h1>
              <p className="text-xs text-slate-500 mt-1">
                Enter your registered Gmail / email address to receive a password reset link.
              </p>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {forgotSuccess && (
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{forgotSuccess}</span>
              </div>
            )}

            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Registered Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/60 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white font-bold text-sm transition"
              >
                {loading ? 'Sending Reset Link...' : 'Send Reset Link'}
              </button>
            </form>
          </div>
        )}

        {view === 'welcome' && (
          <div className="p-6 space-y-5">
            <div className="text-center">
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Become a BuildMitra Partner
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Grow your construction, interiors & home services business
              </p>
            </div>

            <div className="rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 aspect-[4/3]">
              <img
                src="/assets/partner_welcome_checklist.jpg"
                alt="Become a BuildMitra Partner"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/assets/admin_partner_banner.jpg';
                }}
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-blue-50/60 border border-blue-100/80">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-[#2563EB] flex items-center justify-center shrink-0">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">List Your Services</h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Showcase your category, pricing & project portfolio to local buyers.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100/80">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-[#10B981] flex items-center justify-center shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Get Business Leads</h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Receive direct calls & WhatsApp enquiries from verified customers.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-50/60 border border-amber-100/80">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Verified & Trusted</h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Complete quick eKYC verification & earn the BuildMitra Verified badge.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => navigate('/partner/register')}
                className="w-full py-3.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white font-bold text-sm shadow-sm shadow-emerald-600/20 transition"
              >
                Create Account
              </button>
              <button
                type="button"
                onClick={() => switchView('login')}
                className="w-full py-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-semibold text-xs flex items-center justify-center gap-1.5 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Login</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
