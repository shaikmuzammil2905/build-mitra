import React, { useState } from 'react';
import {
  X,
  User,
  Phone,
  Mail,
  Calendar,
  CreditCard,
  ShieldCheck,
  FileText,
  Box,
  CheckCircle2,
  Clock,
  Percent,
  DollarSign,
  Plus
} from 'lucide-react';

export interface AdminUserItem {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  phone: string;
  email: string;
  registeredAt: string;
  lastLogin: string;
  status: 'Active' | 'Blocked' | 'Inactive';
  subscriptionStatus: 'Subscribed' | 'Non-Subscribed';
  plan: string;
  planStart?: string;
  planExpiry?: string;
  amountPaid?: number;
  renewal?: 'Auto' | 'Manual';
}

export interface PlanItem {
  id: string;
  name: string;
  amount: number;
  validity: string;
  subscribers: number;
  status: 'Active' | 'Disabled';
}

export interface PricingConfig {
  pdfPrice: number;
  pdfFree: boolean;
  modelGenPrice: number;
  modelGenFree: boolean;
  modelDownloadPrice: number;
  modelDownloadFree: boolean;
  commissionType: 'percentage' | 'fixed';
  commissionValue: number;
}

export const UserProfileModal: React.FC<{
  user: AdminUserItem | null;
  onClose: () => void;
  onToggleStatus: (id: string, nextStatus: 'Active' | 'Blocked') => void;
}> = ({ user, onClose, onToggleStatus }) => {
  if (!user) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-[#093649] to-[#0E5668] text-white px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${user.avatarBg}`}>
              {user.initials}
            </div>
            <div>
              <h3 className="font-bold text-base">{user.name}</h3>
              <p className="text-xs text-teal-100">{user.id} • Full Profile & Activity History</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-xs">
          {/* Basic Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-teal-700" />
              <div>
                <div className="text-slate-400 text-[10px] font-bold uppercase">Phone</div>
                <div className="font-bold text-slate-800">{user.phone}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-teal-700" />
              <div className="min-w-0">
                <div className="text-slate-400 text-[10px] font-bold uppercase">Email</div>
                <div className="font-bold text-slate-800 truncate">{user.email}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-teal-700" />
              <div>
                <div className="text-slate-400 text-[10px] font-bold uppercase">Joined</div>
                <div className="font-bold text-slate-800">{user.registeredAt}</div>
              </div>
            </div>
          </div>

          {/* Login History */}
          <div>
            <h4 className="font-bold text-slate-800 text-sm mb-2 flex items-center gap-2">
              <Clock className="w-4 h-4 text-teal-600" />
              <span>Login History</span>
            </h4>
            <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
              <div className="p-3 flex items-center justify-between">
                <span className="font-semibold text-slate-700">Last Active Session (Web / Chrome)</span>
                <span className="text-slate-500 font-mono">{user.lastLogin}</span>
              </div>
              <div className="p-3 flex items-center justify-between">
                <span className="font-semibold text-slate-700">Mobile App OTP Verification</span>
                <span className="text-slate-500 font-mono">{user.registeredAt}, 09:42 AM</span>
              </div>
            </div>
          </div>

          {/* Subscription History */}
          <div>
            <h4 className="font-bold text-slate-800 text-sm mb-2 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-emerald-600" />
              <span>Subscription History</span>
            </h4>
            <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900">
                  {user.subscriptionStatus === 'Subscribed' ? `${user.plan} Plan` : 'No Active Subscription'}
                </div>
                <div className="text-slate-500 mt-0.5">
                  {user.subscriptionStatus === 'Subscribed'
                    ? `Start: ${user.planStart || '15 Oct 2026'} • Expiry: ${user.planExpiry || '14 Oct 2027'} • Renewal: ${user.renewal || 'Auto'}`
                    : 'User is currently on Free Tier'}
                </div>
              </div>
              <span className={`px-2.5 py-1 rounded-full font-bold ${user.subscriptionStatus === 'Subscribed' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                {user.subscriptionStatus === 'Subscribed' ? `₹ ${(user.amountPaid || 6000).toLocaleString('en-IN')}` : 'Free'}
              </span>
            </div>
          </div>

          {/* Calculator & 3D Download Payments */}
          <div>
            <h4 className="font-bold text-slate-800 text-sm mb-2 flex items-center gap-2">
              <Box className="w-4 h-4 text-amber-600" />
              <span>Calculator PDF & 3D Model Payments</span>
            </h4>
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="p-2.5">Item</th>
                    <th className="p-2.5">Payment ID</th>
                    <th className="p-2.5">Amount</th>
                    <th className="p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="p-2.5 font-semibold text-slate-800 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-purple-600" /> Building Cost Estimator PDF
                    </td>
                    <td className="p-2.5 font-mono text-slate-600">PAY_892174</td>
                    <td className="p-2.5 font-bold text-slate-900">₹ 299</td>
                    <td className="p-2.5"><span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold">Success</span></td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-semibold text-slate-800 flex items-center gap-1.5">
                      <Box className="w-3.5 h-3.5 text-amber-600" /> G+1 Modern Villa 3D Model
                    </td>
                    <td className="p-2.5 font-mono text-slate-600">PAY_892171</td>
                    <td className="p-2.5 font-bold text-slate-900">₹ 1,499</td>
                    <td className="p-2.5"><span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold">Success</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-200">
            <button
              onClick={() => {
                onToggleStatus(user.id, user.status === 'Active' ? 'Blocked' : 'Active');
                onClose();
              }}
              className={`px-4 py-2 rounded-xl font-bold text-white transition-colors ${
                user.status === 'Active' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {user.status === 'Active' ? 'Block User' : 'Activate User'}
            </button>
            <button onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-slate-700">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AddUserModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSave: (data: { name: string; phone: string; email: string; plan: string }) => void;
}> = ({ open, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [plan, setPlan] = useState('Pro Annual');

  if (!open) return null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    onSave({ name: name.trim(), phone: phone.trim(), email: email.trim(), plan });
    setName('');
    setPhone('');
    setEmail('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <form onSubmit={submit} className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-[#093649] text-white px-5 py-3.5 flex items-center justify-between">
          <h3 className="font-bold text-sm flex items-center gap-2"><User className="w-4 h-4" /> Add New User</h3>
          <button type="button" onClick={onClose} className="p-1 hover:bg-white/10 rounded"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 space-y-3.5 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
            <input required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Karthik Reddy" className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600" />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Mobile Number *</label>
            <input required value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 98765 43210" className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600" />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="user@buildmitra.com" className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:border-teal-600" />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Subscription Plan</label>
            <select value={plan} onChange={e => setPlan(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white focus:outline-none focus:border-teal-600">
              <option value="Pro Annual">Pro Annual (₹ 6,000)</option>
              <option value="Pro Monthly">Pro Monthly (₹ 1,000)</option>
              <option value="Basic Monthly">Basic Monthly (₹ 499)</option>
              <option value="Free Member">Non-Subscribed (Free)</option>
            </select>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-100 font-bold text-slate-600">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#5BB62D] hover:bg-[#4ea124] font-bold text-white flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Create User
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export const PlanModal: React.FC<{
  open: boolean;
  editingPlan: PlanItem | null;
  onClose: () => void;
  onSave: (plan: { id?: string; name: string; amount: number; validity: string; status: 'Active' | 'Disabled' }) => void;
}> = ({ open, editingPlan, onClose, onSave }) => {
  const [name, setName] = useState(editingPlan?.name || '');
  const [amount, setAmount] = useState(String(editingPlan?.amount ?? 999));
  const [validity, setValidity] = useState(editingPlan?.validity || '1 Month');
  const [status, setStatus] = useState<'Active' | 'Disabled'>(editingPlan?.status || 'Active');

  React.useEffect(() => {
    setName(editingPlan?.name || '');
    setAmount(String(editingPlan?.amount ?? 999));
    setValidity(editingPlan?.validity || '1 Month');
    setStatus(editingPlan?.status || 'Active');
  }, [editingPlan, open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({ id: editingPlan?.id, name: name.trim(), amount: Number(amount) || 0, validity, status });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-[#093649] text-white px-5 py-3.5 flex items-center justify-between">
          <h3 className="font-bold text-sm">{editingPlan ? 'Edit Subscription Plan' : 'Create New Subscription Plan'}</h3>
          <button type="button" onClick={onClose} className="p-1 hover:bg-white/10 rounded"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 space-y-3.5 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Package Name *</label>
            <input required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Enterprise Annual" className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Amount (₹) *</label>
              <input required type="number" min="0" value={amount} onChange={e => setAmount(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Validity</label>
              <select value={validity} onChange={e => setValidity(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white">
                <option value="1 Month">1 Month</option>
                <option value="3 Months">3 Months</option>
                <option value="6 Months">6 Months</option>
                <option value="12 Months">12 Months</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Package Status</label>
            <select value={status} onChange={e => setStatus(e.target.value as 'Active' | 'Disabled')} className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white">
              <option value="Active">Active (Available for New Users)</option>
              <option value="Disabled">Disabled (Hidden from Checkout)</option>
            </select>
          </div>
          <p className="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
            Changes apply to new subscriptions only; existing active plans stay unaffected.
          </p>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-100 font-bold text-slate-600">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#0E7C86] hover:bg-[#0b646c] font-bold text-white">Save Package</button>
          </div>
        </div>
      </form>
    </div>
  );
};

export const PricingSettingsModal: React.FC<{
  open: boolean;
  config: PricingConfig;
  onClose: () => void;
  onSave: (next: PricingConfig) => void;
}> = ({ open, config, onClose, onSave }) => {
  const [form, setForm] = useState<PricingConfig>(config);

  React.useEffect(() => {
    setForm(config);
  }, [config, open]);

  if (!open) return null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <form onSubmit={submit} className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="bg-[#093649] text-white px-5 py-3.5 flex items-center justify-between">
          <h3 className="font-bold text-sm flex items-center gap-2"><DollarSign className="w-4 h-4" /> Pricing & Commission Settings</h3>
          <button type="button" onClick={onClose} className="p-1 hover:bg-white/10 rounded"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 space-y-4 text-xs">
          {/* Quotation PDF */}
          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800">Quotation PDF Download Price</span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold text-slate-600">
                <input type="checkbox" checked={form.pdfFree} onChange={e => setForm({ ...form, pdfFree: e.target.checked })} className="rounded accent-teal-600" />
                Make it Free
              </label>
            </div>
            <input type="number" disabled={form.pdfFree} value={form.pdfFree ? 0 : form.pdfPrice} onChange={e => setForm({ ...form, pdfPrice: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white disabled:bg-slate-100" />
          </div>

          {/* 3D Generation & Download */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">3D Generation Price</span>
                <label className="inline-flex items-center gap-1 cursor-pointer text-[11px] font-semibold text-slate-600">
                  <input type="checkbox" checked={form.modelGenFree} onChange={e => setForm({ ...form, modelGenFree: e.target.checked })} className="accent-teal-600" />
                  Free
                </label>
              </div>
              <input type="number" disabled={form.modelGenFree} value={form.modelGenFree ? 0 : form.modelGenPrice} onChange={e => setForm({ ...form, modelGenPrice: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white disabled:bg-slate-100" />
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">3D Download Price</span>
                <label className="inline-flex items-center gap-1 cursor-pointer text-[11px] font-semibold text-slate-600">
                  <input type="checkbox" checked={form.modelDownloadFree} onChange={e => setForm({ ...form, modelDownloadFree: e.target.checked })} className="accent-teal-600" />
                  Free
                </label>
              </div>
              <input type="number" disabled={form.modelDownloadFree} value={form.modelDownloadFree ? 0 : form.modelDownloadPrice} onChange={e => setForm({ ...form, modelDownloadPrice: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white disabled:bg-slate-100" />
            </div>
          </div>

          {/* Commission */}
          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
            <span className="font-bold text-slate-800 flex items-center gap-1"><Percent className="w-3.5 h-3.5 text-teal-700" /> Partner Commission Setting</span>
            <div className="grid grid-cols-2 gap-2">
              <select value={form.commissionType} onChange={e => setForm({ ...form, commissionType: e.target.value as any })} className="px-3 py-2 border border-slate-300 rounded-xl bg-white">
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
              </select>
              <input type="number" value={form.commissionValue} onChange={e => setForm({ ...form, commissionValue: Number(e.target.value) })} className="px-3 py-2 border border-slate-300 rounded-xl bg-white" />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-100 font-bold text-slate-600">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#0E7C86] hover:bg-[#0b646c] font-bold text-white flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Save & Log Audit
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
