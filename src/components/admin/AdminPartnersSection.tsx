import React, { useState, useEffect } from 'react';
import {
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  CreditCard,
  Search,
  Download,
  Plus,
  MoreHorizontal,
  Edit3,
  Crown,
  ShieldCheck,
  MapPin,
  Phone,
  X,
  Trash2,
  Layers
} from 'lucide-react';
import { api } from '../../services/api';

interface AdminPartnersSectionProps {
  onShowToast: (msg: string) => void;
  onExportCsv: (filename: string, rows: Record<string, any>[]) => void;
}

export const AdminPartnersSection: React.FC<AdminPartnersSectionProps> = ({
  onShowToast,
  onExportCsv
}) => {
  const [subView, setSubView] = useState<'directory' | 'categories' | 'leads'>('directory');
  const [partners, setPartners] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([
    {
      id: 'plan-basic',
      name: 'Basic',
      price: 799,
      duration: '1 Month',
      leadLimit: '15 Leads / month',
      featureFlags: { businessListing: true, portfolioGallery: false, prioritySearch: false, featuredBadge: false, analytics: false, unlimitedLeads: false },
      features: ['Business listing on platform', 'Limited leads per month', 'Basic profile (name, services, contact)'],
      active: true
    },
    {
      id: 'plan-standard',
      name: 'Standard',
      price: 1999,
      duration: '3 Months',
      leadLimit: '50 Leads / month',
      featureFlags: { businessListing: true, portfolioGallery: true, prioritySearch: true, featuredBadge: false, analytics: false, unlimitedLeads: false },
      features: ['Business listing', 'More leads per month', 'Portfolio gallery', 'Priority in search results'],
      active: true
    },
    {
      id: 'plan-premium',
      name: 'Premium',
      price: 5999,
      duration: '12 Months',
      leadLimit: 'Unlimited',
      featureFlags: { businessListing: true, portfolioGallery: true, prioritySearch: true, featuredBadge: true, analytics: true, unlimitedLeads: true },
      features: ['Unlimited leads', 'Featured badge', 'Top placement in search', 'Analytics (views, leads, conversion)'],
      active: true
    }
  ]);
  const [leads, setLeads] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);

  // Filters
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [cityFilter, setCityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [planFilter, setPlanFilter] = useState('All');

  // Plan Editor (Right side of image copy 40.png)
  const [editingPlanId, setEditingPlanId] = useState<string | null>('plan-premium');
  const [planForm, setPlanForm] = useState({
    name: 'Premium',
    price: '5999',
    duration: '12 Months',
    leadLimit: 'Unlimited',
    businessListing: true,
    portfolioGallery: true,
    prioritySearch: true,
    featuredBadge: true,
    analytics: true,
    unlimitedLeads: true,
    active: true
  });

  // Modals
  const [addPartnerOpen, setAddPartnerOpen] = useState(false);
  const [viewPartner, setViewPartner] = useState<any | null>(null);
  const [rejectTarget, setRejectTarget] = useState<any | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [extendTarget, setExtendTarget] = useState<any | null>(null);
  const [extendMonths, setExtendMonths] = useState('1');
  const [extendReason, setExtendReason] = useState('Loyalty extension');
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');

  // Add Partner Form
  const [newPartner, setNewPartner] = useState({
    name: '',
    businessName: '',
    phone: '',
    whatsapp: '',
    email: '',
    category: 'Civil Contractors',
    city: 'Hyderabad',
    state: 'Telangana',
    pincode: '',
    experienceYears: '5'
  });

  const loadAll = async () => {
    const [pRes, cRes, plRes, lRes, payRes] = await Promise.allSettled([
      api.getPartners(),
      api.getPartnerCategories(),
      api.getSubscriptionPlans(),
      api.getLeads(),
      api.getPayments()
    ]);
    if (pRes.status === 'fulfilled' && Array.isArray(pRes.value)) setPartners(pRes.value);
    if (cRes.status === 'fulfilled' && Array.isArray(cRes.value)) setCategories(cRes.value);
    if (plRes.status === 'fulfilled' && Array.isArray(plRes.value) && plRes.value.length) setPlans(plRes.value);
    if (lRes.status === 'fulfilled' && Array.isArray(lRes.value)) setLeads(lRes.value);
    if (payRes.status === 'fulfilled' && Array.isArray(payRes.value)) setPayments(payRes.value);
  };

  useEffect(() => {
    loadAll();
  }, []);

  // Live Statistics computed directly from DB records
  const totalPartners = partners.length;
  const pendingApprovals = partners.filter(p => p.status === 'Pending Approval' || p.status === 'Pending').length;
  const activeSubs = partners.filter(p => p.subscriptionStatus === 'Active').length;
  const expiredSubs = partners.filter(p => p.subscriptionStatus === 'Expired').length;
  const subRevenue = payments
    .filter(pay => pay.status === 'Captured' && (pay.purpose || '').toLowerCase().includes('subscription'))
    .reduce((sum, pay) => sum + (Number(pay.amount) || 0), 0);

  const filteredPartners = partners.filter(p => {
    const q = search.toLowerCase();
    const matchesQ =
      !q ||
      (p.name || '').toLowerCase().includes(q) ||
      (p.businessName || '').toLowerCase().includes(q) ||
      (p.phone || '').includes(q);
    const matchesCat = catFilter === 'All' || p.category === catFilter;
    const matchesCity = cityFilter === 'All' || (p.city || '').includes(cityFilter) || (p.serviceLocations || []).some((l: string) => l.includes(cityFilter));
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    const matchesPlan = planFilter === 'All' || p.subscriptionPlan === planFilter;
    return matchesQ && matchesCat && matchesCity && matchesStatus && matchesPlan;
  });

  const handleSelectPlanForEdit = (pl: any) => {
    setEditingPlanId(pl.id);
    setPlanForm({
      name: pl.name,
      price: String(pl.price ?? pl.amount ?? 0),
      duration: pl.duration || '1 Month',
      leadLimit: pl.leadLimit || 'Unlimited',
      businessListing: pl.featureFlags?.businessListing ?? true,
      portfolioGallery: pl.featureFlags?.portfolioGallery ?? false,
      prioritySearch: pl.featureFlags?.prioritySearch ?? false,
      featuredBadge: pl.featureFlags?.featuredBadge ?? false,
      analytics: pl.featureFlags?.analytics ?? false,
      unlimitedLeads: pl.featureFlags?.unlimitedLeads ?? false,
      active: pl.active !== false
    });
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    const features: string[] = [];
    if (planForm.businessListing) features.push('Business listing on platform');
    if (planForm.portfolioGallery) features.push('Portfolio gallery');
    if (planForm.prioritySearch) features.push('Priority in search results');
    if (planForm.featuredBadge) features.push('Featured badge');
    if (planForm.analytics) features.push('Analytics (views, leads, conversion)');
    if (planForm.unlimitedLeads) features.push('Unlimited leads');

    const payload = {
      name: planForm.name,
      price: Number(planForm.price) || 0,
      amount: Number(planForm.price) || 0,
      duration: planForm.duration,
      validity: planForm.duration,
      leadLimit: planForm.leadLimit,
      featureFlags: {
        businessListing: planForm.businessListing,
        portfolioGallery: planForm.portfolioGallery,
        prioritySearch: planForm.prioritySearch,
        featuredBadge: planForm.featuredBadge,
        analytics: planForm.analytics,
        unlimitedLeads: planForm.unlimitedLeads
      },
      features,
      active: planForm.active
    };

    try {
      if (editingPlanId) {
        await api.updateSubscriptionPlan(editingPlanId, payload);
        onShowToast(`Saved "${planForm.name}" subscription plan!`);
      } else {
        await api.createSubscriptionPlan(payload);
        onShowToast(`Created "${planForm.name}" subscription plan!`);
      }
      loadAll();
    } catch (err: any) {
      onShowToast(err.message || 'Saved plan locally');
    }
  };

  const handleCreatePartner = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.registerPartner({
        ...newPartner,
        experienceYears: Number(newPartner.experienceYears) || 1,
        serviceLocations: [newPartner.city],
        status: 'Approved'
      });
      onShowToast(`Partner "${newPartner.name}" added to directory!`);
      setAddPartnerOpen(false);
      setNewPartner({ name: '', businessName: '', phone: '', whatsapp: '', email: '', category: 'Civil Contractors', city: 'Hyderabad', state: 'Telangana', pincode: '', experienceYears: '5' });
      loadAll();
    } catch (err: any) {
      onShowToast(err.message || 'Could not add partner');
    }
  };

  const handleStatusUpdate = async (id: string, status: string, reason?: string) => {
    try {
      await api.updatePartnerStatus(id, status as any, reason);
      onShowToast(`Partner ${id} updated to ${status}`);
      setMenuOpenId(null);
      loadAll();
    } catch (err: any) {
      onShowToast(err.message || 'Error updating status');
    }
  };

  const handleExtendSub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extendTarget) return;
    try {
      await api.extendPartnerSubscription(extendTarget.id, { months: Number(extendMonths) || 1, reason: extendReason });
      onShowToast(`Extended subscription for ${extendTarget.name} by ${extendMonths} month(s)`);
      setExtendTarget(null);
      loadAll();
    } catch (err: any) {
      onShowToast(err.message || 'Extension failed');
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-3">
      {/* Header Section (image copy 40.png) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 text-[#1D4ED8] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 leading-tight">Partners</h1>
            <p className="text-xs text-slate-500">Manage partners (service providers), approvals, subscriptions and plans.</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 text-xs font-bold self-start sm:self-auto">
          <button onClick={() => setSubView('directory')} className={`px-3 py-1.5 rounded-lg ${subView === 'directory' ? 'bg-[#1D4ED8] text-white' : 'text-slate-600'}`}>
            Directory & Plans
          </button>
          <button onClick={() => setSubView('categories')} className={`px-3 py-1.5 rounded-lg ${subView === 'categories' ? 'bg-[#1D4ED8] text-white' : 'text-slate-600'}`}>
            Categories ({categories.length})
          </button>
          <button onClick={() => setSubView('leads')} className={`px-3 py-1.5 rounded-lg ${subView === 'leads' ? 'bg-[#1D4ED8] text-white' : 'text-slate-600'}`}>
            Partner Leads ({leads.length})
          </button>
        </div>
      </div>

      {/* 5 Live Database Statistics Cards (image copy 40.png) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="bg-gradient-to-br from-sky-50 to-white p-4 rounded-2xl border border-sky-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-sky-100 text-blue-600 flex items-center justify-center shrink-0"><Users className="w-5 h-5" /></div>
          <div>
            <div className="text-[11px] font-bold text-slate-600">Total Partners</div>
            <div className="text-2xl font-black text-slate-900">{totalPartners}</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-white p-4 rounded-2xl border border-amber-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0"><Clock className="w-5 h-5" /></div>
          <div>
            <div className="text-[11px] font-bold text-slate-600">Pending Approvals</div>
            <div className="text-2xl font-black text-amber-700">{pendingApprovals}</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-50 to-white p-4 rounded-2xl border border-emerald-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0"><CheckCircle2 className="w-5 h-5" /></div>
          <div>
            <div className="text-[11px] font-bold text-slate-600">Active Subscriptions</div>
            <div className="text-2xl font-black text-emerald-700">{activeSubs}</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-rose-50 to-white p-4 rounded-2xl border border-rose-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0"><XCircle className="w-5 h-5" /></div>
          <div>
            <div className="text-[11px] font-bold text-slate-600">Expired Subscriptions</div>
            <div className="text-2xl font-black text-rose-700">{expiredSubs}</div>
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 bg-gradient-to-br from-indigo-50 to-white p-4 rounded-2xl border border-indigo-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0"><CreditCard className="w-5 h-5" /></div>
          <div>
            <div className="text-[11px] font-bold text-slate-600">Subscription Revenue</div>
            <div className="text-xl font-black text-slate-900">₹ {subRevenue.toLocaleString('en-IN')}</div>
          </div>
        </div>
      </div>

      {subView === 'directory' && (
        <>
          {/* MIDDLE: PARTNER DIRECTORY (image copy 40.png) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-[#1D4ED8]" /> Partner Directory
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onExportCsv('buildmitra_partners.csv', filteredPartners)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Export
                </button>
                <button
                  onClick={() => setAddPartnerOpen(true)}
                  className="px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
                >
                  <Plus className="w-4 h-4" /> Add Partner
                </button>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
              <div className="relative lg:col-span-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search name, business or mobile..."
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>
              <select value={catFilter} onChange={e => setCatFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold">
                <option value="All">Category: All</option>
                {Array.from(new Set(partners.map(p => p.category))).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={cityFilter} onChange={e => setCityFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold">
                <option value="All">City: All</option>
                <option value="Hyderabad">Hyderabad</option>
                <option value="Bengaluru">Bengaluru</option>
                <option value="Chennai">Chennai</option>
              </select>
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold">
                <option value="All">Status: All</option>
                <option value="Approved">Approved</option>
                <option value="Pending Approval">Pending Approval</option>
                <option value="Rejected">Rejected</option>
                <option value="Suspended">Suspended</option>
              </select>
              <select value={planFilter} onChange={e => setPlanFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold">
                <option value="All">Plan: All</option>
                {plans.map(pl => <option key={pl.id} value={pl.name}>{pl.name}</option>)}
              </select>
              <button
                onClick={() => { setSearch(''); setCatFilter('All'); setCityFilter('All'); setStatusFilter('All'); setPlanFilter('All'); }}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 font-bold text-slate-700"
              >
                Reset
              </button>
            </div>

            {/* Desktop Partner Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-y border-slate-200">
                  <tr>
                    <th className="p-3">Partner / Business</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Contact & City</th>
                    <th className="p-3">KYC Status</th>
                    <th className="p-3">Plan</th>
                    <th className="p-3">Expiry</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPartners.map(p => {
                    const initials = (p.name || 'BM').split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();
                    const isPending = p.status === 'Pending Approval' || p.status === 'Pending';
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="p-3">
                          <div className="flex items-center gap-2.5">
                            <span className="w-8 h-8 rounded-full bg-sky-100 text-blue-700 font-bold flex items-center justify-center shrink-0">{initials}</span>
                            <div>
                              <div className="font-bold text-slate-900">{p.name}</div>
                              <div className="text-[11px] text-slate-500">{p.businessName}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          <span className="px-2.5 py-1 rounded-full bg-sky-50 text-blue-700 font-bold text-[11px]">{p.category}</span>
                        </td>
                        <td className="p-3">
                          <div className="font-semibold text-slate-800">{p.phone}</div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1"><MapPin className="w-3 h-3" /> {p.city || p.serviceLocations?.[0] || 'Hyderabad'}</div>
                        </td>
                        <td className="p-3">
                          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            p.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : p.status === 'Rejected' || p.status === 'Suspended' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {p.status === 'Approved' ? 'Verified' : p.status}
                          </span>
                        </td>
                        <td className="p-3 font-bold text-slate-800">{p.subscriptionPlan || '—'}</td>
                        <td className="p-3 text-slate-600">{p.subscriptionExpiry || '—'}</td>
                        <td className="p-3 text-right">
                          <div className="inline-flex items-center gap-1.5 relative">
                            {isPending ? (
                              <>
                                <button onClick={() => handleStatusUpdate(p.id, 'Approved')} className="px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold">Approve</button>
                                <button onClick={() => { setRejectTarget(p); setRejectReason(''); }} className="px-2.5 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold">Reject</button>
                              </>
                            ) : (
                              <>
                                <button onClick={() => setViewPartner(p)} className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 font-bold text-slate-700">View</button>
                                <button onClick={() => setExtendTarget(p)} className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-blue-700 font-bold">Extend</button>
                              </>
                            )}
                            <button onClick={() => setMenuOpenId(menuOpenId === p.id ? null : p.id)} className="p-1.5 rounded-lg hover:bg-slate-100">
                              <MoreHorizontal className="w-4 h-4 text-slate-500" />
                            </button>
                            {menuOpenId === p.id && (
                              <div className="absolute right-0 top-8 w-44 bg-white rounded-xl border border-slate-200 shadow-xl z-20 py-1 text-left">
                                <button onClick={() => { setViewPartner(p); setMenuOpenId(null); }} className="w-full px-3 py-1.5 hover:bg-slate-50 font-semibold">View Details</button>
                                <button onClick={() => handleStatusUpdate(p.id, 'Approved')} className="w-full px-3 py-1.5 hover:bg-slate-50 font-semibold text-emerald-700">Approve / Activate</button>
                                <button onClick={() => handleStatusUpdate(p.id, 'Suspended', 'Admin suspension')} className="w-full px-3 py-1.5 hover:bg-slate-50 font-semibold text-rose-600">Suspend Partner</button>
                                <button onClick={() => { setExtendTarget(p); setMenuOpenId(null); }} className="w-full px-3 py-1.5 hover:bg-slate-50 font-semibold text-blue-700">Extend Subscription</button>
                                <button
                                  onClick={async () => {
                                    await api.deletePartner(p.id);
                                    setMenuOpenId(null);
                                    onShowToast(`Archived partner ${p.name}`);
                                    loadAll();
                                  }}
                                  className="w-full px-3 py-1.5 hover:bg-rose-50 font-semibold text-rose-700"
                                >
                                  Delete / Archive
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="lg:hidden space-y-2.5">
              {filteredPartners.map(p => (
                <div key={p.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-bold text-slate-900">{p.name}</div>
                      <div className="text-[11px] text-slate-500">{p.businessName} • {p.category}</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {p.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-600">
                    <span>{p.phone}</span>
                    <span>Plan: <strong>{p.subscriptionPlan || '—'}</strong></span>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button onClick={() => setViewPartner(p)} className="flex-1 py-1.5 rounded-lg border border-slate-200 bg-white font-bold">View</button>
                    {p.status !== 'Approved' ? (
                      <button onClick={() => handleStatusUpdate(p.id, 'Approved')} className="flex-1 py-1.5 rounded-lg bg-emerald-600 text-white font-bold">Approve</button>
                    ) : (
                      <button onClick={() => setExtendTarget(p)} className="flex-1 py-1.5 rounded-lg bg-[#1D4ED8] text-white font-bold">Extend</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* BOTTOM: SUBSCRIPTION PLANS + INLINE EDITOR (image copy 40.png) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left: Subscription Plans */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#1D4ED8]" /> Subscription Plans
                  </h3>
                  <p className="text-xs text-slate-500">Create and manage subscription plans, prices and features for partners.</p>
                </div>
                <button
                  onClick={() => {
                    setEditingPlanId(null);
                    setPlanForm({ name: '', price: '999', duration: '1 Month', leadLimit: '25 Leads / month', businessListing: true, portfolioGallery: true, prioritySearch: false, featuredBadge: false, analytics: false, unlimitedLeads: false, active: true });
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold flex items-center gap-1 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" /> Create Plan
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {plans.slice(0, 3).map((pl, idx) => {
                  const accent = idx === 0 ? 'border-emerald-200 bg-emerald-50/40' : idx === 1 ? 'border-sky-200 bg-sky-50/40' : 'border-rose-200 bg-rose-50/40';
                  return (
                    <div key={pl.id} className={`rounded-2xl border p-4 flex flex-col justify-between space-y-3 ${accent}`}>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Crown className={`w-5 h-5 ${idx === 0 ? 'text-emerald-600' : idx === 1 ? 'text-blue-600' : 'text-amber-500'}`} />
                          <div>
                            <div className="font-black text-slate-900 text-sm">{pl.name}</div>
                            <div className="text-[11px] text-slate-500">{pl.duration}</div>
                          </div>
                        </div>
                        <div className="bg-white rounded-xl border border-slate-200 px-3 py-1.5 flex items-center justify-between text-xs">
                          <span className="text-slate-500 font-semibold">Set price (₹)</span>
                          <span className="font-black text-slate-900">₹ {Number(pl.price ?? pl.amount ?? 0).toLocaleString('en-IN')}</span>
                        </div>
                        <ul className="space-y-1.5 text-[11px] text-slate-700 pt-1">
                          {(pl.features || []).slice(0, 4).map((f: string) => (
                            <li key={f} className="flex items-start gap-1.5">
                              <span className="text-emerald-600 font-bold">✓</span>
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <button
                        onClick={() => handleSelectPlanForEdit(pl)}
                        className="w-full py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-[#1D4ED8] flex items-center justify-center gap-1.5"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit Plan
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Create / Edit Subscription Plan Editor */}
            <form onSubmit={handleSavePlan} className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <h3 className="text-sm font-black text-slate-900">
                  {editingPlanId ? 'Create / Edit Subscription Plan' : 'Create New Subscription Plan'}
                </h3>
                {editingPlanId && <span className="text-[10px] font-bold bg-sky-50 text-blue-700 px-2 py-0.5 rounded-full">Editing: {planForm.name}</span>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Plan Name *</label>
                  <input required value={planForm.name} onChange={e => setPlanForm({ ...planForm, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Price (INR) *</label>
                  <input required type="number" value={planForm.price} onChange={e => setPlanForm({ ...planForm, price: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Duration *</label>
                  <select value={planForm.duration} onChange={e => setPlanForm({ ...planForm, duration: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold">
                    <option>1 Month</option>
                    <option>3 Months</option>
                    <option>6 Months</option>
                    <option>12 Months</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Lead Limit</label>
                  <input value={planForm.leadLimit} onChange={e => setPlanForm({ ...planForm, leadLimit: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold" />
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <div className="font-bold text-slate-700">Features (toggle on/off)</div>
                {[
                  { key: 'businessListing', label: 'Business listing on platform' },
                  { key: 'portfolioGallery', label: 'Portfolio gallery' },
                  { key: 'prioritySearch', label: 'Priority in search results' },
                  { key: 'featuredBadge', label: 'Featured badge' },
                  { key: 'analytics', label: 'Analytics (profile views, leads, conversion)' },
                  { key: 'unlimitedLeads', label: 'Unlimited leads' }
                ].map(f => (
                  <label key={f.key} className="flex items-center justify-between py-1 cursor-pointer">
                    <span className="text-slate-700 font-semibold">✓ {f.label}</span>
                    <input
                      type="checkbox"
                      checked={(planForm as any)[f.key]}
                      onChange={e => setPlanForm({ ...planForm, [f.key]: e.target.checked })}
                      className="w-4 h-4 accent-emerald-600"
                    />
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button type="button" onClick={() => handleSelectPlanForEdit(plans[2] || plans[0])} className="py-2.5 rounded-xl border border-slate-200 font-bold text-slate-700">
                  Cancel
                </button>
                <button type="submit" className="py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white font-bold shadow-xs">
                  Save Plan
                </button>
              </div>
            </form>
          </div>
        </>
      )}

      {/* SUBVIEW: CATEGORIES MANAGEMENT */}
      {subView === 'categories' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-sm font-black text-slate-900">Service Categories</h3>
            <form
              onSubmit={async e => {
                e.preventDefault();
                if (!newCategoryName.trim()) return;
                await api.createPartnerCategory(newCategoryName.trim());
                setNewCategoryName('');
                onShowToast('Category added!');
                loadAll();
              }}
              className="flex gap-2 text-xs"
            >
              <input value={newCategoryName} onChange={e => setNewCategoryName(e.target.value)} placeholder="New category name..." className="px-3 py-1.5 rounded-xl border border-slate-200" />
              <button type="submit" className="px-3 py-1.5 rounded-xl bg-[#1D4ED8] text-white font-bold">+ Add</button>
            </form>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            {categories.map(c => (
              <div key={c.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                <span className="font-bold text-slate-800">{c.name}</span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">Active</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBVIEW: PARTNER LEADS */}
      {subView === 'leads' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3 text-xs">
          <h3 className="text-sm font-black text-slate-900">Partner Leads Monitor</h3>
          {leads.map(l => (
            <div key={l.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900">{l.customerName} ({l.customerMobile})</div>
                <div className="text-slate-600">{l.requirement} • {l.location}</div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-blue-700 font-bold">{l.status}</span>
            </div>
          ))}
        </div>
      )}

      {/* ADD PARTNER MODAL */}
      {addPartnerOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleCreatePartner} className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden text-xs">
            <div className="bg-[#1D4ED8] text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-bold text-sm">Add New Partner</h3>
              <button type="button" onClick={() => setAddPartnerOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-3 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block font-bold mb-1">Full Name *</label><input required value={newPartner.name} onChange={e => setNewPartner({ ...newPartner, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" /></div>
                <div><label className="block font-bold mb-1">Business Name *</label><input required value={newPartner.businessName} onChange={e => setNewPartner({ ...newPartner, businessName: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block font-bold mb-1">Mobile *</label><input required value={newPartner.phone} onChange={e => setNewPartner({ ...newPartner, phone: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" /></div>
                <div><label className="block font-bold mb-1">Email *</label><input required type="email" value={newPartner.email} onChange={e => setNewPartner({ ...newPartner, email: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Category *</label>
                  <select value={newPartner.category} onChange={e => setNewPartner({ ...newPartner, category: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white">
                    {['Civil Contractors', 'Painters', 'Electricians', 'Plumbers', 'Interior Designers', 'Architects', 'Builders & Developers', 'Material Suppliers', 'Labour Contractors'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div><label className="block font-bold mb-1">City *</label><input required value={newPartner.city} onChange={e => setNewPartner({ ...newPartner, city: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-xl" /></div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setAddPartnerOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 font-bold">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#1D4ED8] text-white font-bold">Save Partner</button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* VIEW PARTNER DETAILS MODAL */}
      {viewPartner && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="font-black text-sm text-slate-900">{viewPartner.businessName}</h3>
              <button onClick={() => setViewPartner(null)}><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 bg-slate-50 p-3 rounded-xl">
              <div><span className="text-slate-400">Name:</span> <strong>{viewPartner.name}</strong></div>
              <div><span className="text-slate-400">Category:</span> <strong>{viewPartner.category}</strong></div>
              <div><span className="text-slate-400">Phone:</span> <strong>{viewPartner.phone}</strong></div>
              <div><span className="text-slate-400">Email:</span> <strong>{viewPartner.email}</strong></div>
              <div><span className="text-slate-400">Plan:</span> <strong>{viewPartner.subscriptionPlan}</strong></div>
              <div><span className="text-slate-400">Status:</span> <strong>{viewPartner.status}</strong></div>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setViewPartner(null)} className="px-4 py-2 rounded-xl bg-slate-100 font-bold">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* REJECT REASON MODAL */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={e => { e.preventDefault(); handleStatusUpdate(rejectTarget.id, 'Rejected', rejectReason); setRejectTarget(null); }}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-5 space-y-3 text-xs"
          >
            <h3 className="font-bold text-sm text-slate-900">Reject Partner: {rejectTarget.name}</h3>
            <textarea required rows={3} value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="Mandatory rejection reason (visible to partner)..." className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setRejectTarget(null)} className="px-4 py-2 rounded-xl bg-slate-100 font-bold">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-rose-600 text-white font-bold">Confirm Reject</button>
            </div>
          </form>
        </div>
      )}

      {/* EXTEND SUBSCRIPTION MODAL */}
      {extendTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleExtendSub} className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-5 space-y-3 text-xs">
            <h3 className="font-bold text-sm text-slate-900">Extend Subscription: {extendTarget.name}</h3>
            <div>
              <label className="block font-bold mb-1">Extend by Months</label>
              <select value={extendMonths} onChange={e => setExtendMonths(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white">
                <option value="1">1 Month</option>
                <option value="3">3 Months</option>
                <option value="6">6 Months</option>
                <option value="12">12 Months</option>
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">Reason</label>
              <input value={extendReason} onChange={e => setExtendReason(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-xl" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setExtendTarget(null)} className="px-4 py-2 rounded-xl bg-slate-100 font-bold">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#1D4ED8] text-white font-bold">Extend Now</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
