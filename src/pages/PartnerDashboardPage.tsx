import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Home,
  FileText,
  Layers,
  Crown,
  User,
  Bell,
  Phone,
  MessageCircle,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  Star,
  BarChart3,
  Wallet,
  ShieldCheck,
  LifeBuoy,
  Settings,
  ChevronRight,
  MapPin,
  Wrench,
  Image as ImageIcon,
  Menu
} from 'lucide-react';

type PartnerTabKey =
  | 'home'
  | 'leads'
  | 'services'
  | 'plans'
  | 'profile'
  | 'portfolio'
  | 'reviews'
  | 'earnings'
  | 'analytics'
  | 'support';

export const PartnerDashboardPage: React.FC = () => {
  const { partner, togglePartnerOnline } = useApp();
  const [activeTab, setActiveTab] = useState<PartnerTabKey>('home');
  const [leadFilter, setLeadFilter] = useState<'New' | 'Contacted' | 'Converted' | 'Closed'>('New');
  const [serviceFilter, setServiceFilter] = useState<string>('All');
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [selectedPlanId, setSelectedPlanId] = useState('plan-premium');
  const [toast, setToast] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const [plans, setPlans] = useState<any[]>([
    { id: 'plan-basic', name: 'Basic', price: 799, duration: '1 Month', features: ['Platform Listing', 'Limited Leads', 'Basic Profile'] },
    { id: 'plan-standard', name: 'Standard', price: 1999, duration: '3 Months', features: ['More Leads', 'Portfolio Gallery', 'Priority in Search'] },
    { id: 'plan-premium', name: 'Premium', price: 5999, duration: '12 Months', features: ['Unlimited Leads', 'Featured Badge', 'Top Placement', 'Analytics'] }
  ]);

  const [leads, setLeads] = useState<any[]>([
    { id: 'LEAD-901', customerName: 'Vikram Reddy', customerMobile: '+91 98480 22331', requirement: 'House Construction (G+1) - 1800 Sq.ft', location: 'Miyapur, Hyderabad', budget: 'As per discussion', date: 'Today, 10:24 AM', status: 'New' },
    { id: 'LEAD-902', customerName: 'Sneha Varma', customerMobile: '+91 99123 44556', requirement: 'Home Interior Work (Living + Kitchen)', location: 'Kukatpally, Hyderabad', budget: '₹5L – ₹8L', date: 'Today, 09:40 AM', status: 'New' },
    { id: 'LEAD-903', customerName: 'Arjun Menon', customerMobile: '+91 98850 77889', requirement: '3-Phase Panel & Smart Automation', location: 'Jubilee Hills, Hyderabad', budget: '₹1.2L', date: 'Yesterday, 04:15 PM', status: 'Contacted' }
  ]);

  const [myServices, setMyServices] = useState<any[]>([
    { id: 'SRV-P1', name: 'Building Construction', category: 'Contractor', price: '1,850', unit: 'Sq.Ft', area: 'Hyderabad, Rangareddy', active: true, image: '/assets/building_construction_site.jpg' },
    { id: 'SRV-P2', name: 'Plumbing Work', category: 'Plumber', price: '499', unit: 'Visit', area: 'Hyderabad (Within 30 km)', active: true, image: '/assets/cat_plumbing.jpg' }
  ]);

  const [reviews, setReviews] = useState<any[]>([
    { id: 'REV-1', customerName: 'Kiran Rao', rating: 5, comment: 'Excellent structural quality and timely milestone delivery!', reply: 'Thank you Kiran!', date: '28 Nov 2026' },
    { id: 'REV-2', customerName: 'Meera Nair', rating: 4.8, comment: 'Very transparent BOQ and clean site supervision.', reply: '', date: '22 Nov 2026' }
  ]);

  const [addServiceOpen, setAddServiceOpen] = useState(false);
  const [newSvc, setNewSvc] = useState({ name: '', category: 'Construction', price: '', unit: 'Sq.Ft', area: 'Hyderabad' });

  useEffect(() => {
    api.getSubscriptionPlans().then(pl => {
      if (Array.isArray(pl) && pl.length) setPlans(pl.filter((p: any) => p.active !== false));
    }).catch(() => {});
    api.getLeads().then(l => {
      if (Array.isArray(l) && l.length) setLeads(l);
    }).catch(() => {});
    api.getReviews().then(r => {
      if (Array.isArray(r) && r.length) setReviews(r);
    }).catch(() => {});
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleUpdateLeadStatus = async (leadId: string, nextStatus: string) => {
    setLeads(prev => prev.map(l => (l.id === leadId ? { ...l, status: nextStatus } : l)));
    showToast(`Lead marked as ${nextStatus}`);
    try { await api.updateLeadStatus(leadId, nextStatus); } catch {}
  };

  const handleApplyCoupon = () => {
    if (couponCode.trim().toUpperCase() === 'MITRA20') {
      setAppliedDiscount(20);
      showToast('Coupon MITRA20 applied (20% OFF)!');
    } else if (couponCode.trim().toUpperCase() === 'PARTNER10') {
      setAppliedDiscount(10);
      showToast('Coupon PARTNER10 applied (10% OFF)!');
    } else {
      setAppliedDiscount(0);
      showToast('Invalid coupon code. Try MITRA20');
    }
  };

  const handleUpgradePlan = () => {
    const plan = plans.find(p => p.id === selectedPlanId) || plans[2];
    const basePrice = Number(plan.price ?? plan.amount ?? 1999);
    const finalPrice = Math.round(basePrice * (1 - appliedDiscount / 100));
    showToast(`Initiating Razorpay checkout for ${plan.name} (₹ ${finalPrice.toLocaleString('en-IN')})...`);
  };

  const filteredLeads = leads.filter(l => l.status === leadFilter);
  const filteredServices = myServices.filter(s => serviceFilter === 'All' || s.category.toLowerCase().includes(serviceFilter.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#F4F7FA] pb-20">
      <div className="max-w-3xl mx-auto bg-[#F4F7FA]">
        {/* Top Clean BuildMitra App Header (image copy 41.png) */}
        <header className="bg-white border-b border-slate-200 px-3.5 py-2.5 sticky top-0 z-30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open partner menu"
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700"
            >
              <Menu className="w-5 h-5" />
            </button>
            <img src="/assets/logo.png" alt="BuildMitra" className="h-7 object-contain" />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={togglePartnerOnline}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 border ${
                partner.isOnline ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${partner.isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
              <span>{partner.isOnline ? 'Online' : 'Offline'}</span>
            </button>
            <button onClick={() => setActiveTab('support')} className="relative p-1.5 rounded-full bg-slate-100 text-slate-700">
              <Bell className="w-4 h-4" />
              <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">3</span>
            </button>
            <button onClick={() => setActiveTab('profile')} className="w-8 h-8 rounded-full bg-[#0B4EA2] text-white font-bold text-xs flex items-center justify-center">
              {(partner.name || 'RS').slice(0, 2).toUpperCase()}
            </button>
          </div>
        </header>

        {/* Partner Slide-Out Navigation Drawer */}
        {menuOpen && (
          <div className="fixed inset-0 z-50 flex">
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setMenuOpen(false)} />
            <aside className="relative w-64 max-w-[80vw] bg-white h-full shadow-2xl z-10 flex flex-col">
              <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                <img src="/assets/logo.png" alt="BuildMitra" className="h-7 object-contain" />
                <button onClick={() => setMenuOpen(false)} className="px-2 py-1 rounded-lg bg-slate-100 text-xs font-bold text-slate-700">✕</button>
              </div>
              <nav className="flex-1 p-3 space-y-1 overflow-y-auto text-xs font-bold">
                {[
                  { key: 'home', label: 'Home / Overview', icon: Home },
                  { key: 'leads', label: 'Leads', icon: FileText },
                  { key: 'services', label: 'My Services', icon: Wrench },
                  { key: 'portfolio', label: 'Portfolio', icon: ImageIcon },
                  { key: 'profile', label: 'Profile & KYC', icon: ShieldCheck },
                  { key: 'plans', label: 'Subscription Plans', icon: Crown },
                  { key: 'reviews', label: 'Reviews & Ratings', icon: Star },
                  { key: 'earnings', label: 'Earnings & Payments', icon: Wallet },
                  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
                  { key: 'support', label: 'Notifications & Support', icon: LifeBuoy }
                ].map(item => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      onClick={() => { setActiveTab(item.key as PartnerTabKey); setMenuOpen(false); }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition-colors ${
                        activeTab === item.key ? 'bg-[#0B4EA2] text-white' : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              <div className="p-3 border-t border-slate-200">
                <Link to="/" className="w-full py-2 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold flex items-center justify-center">
                  Back to Main Website
                </Link>
              </div>
            </aside>
          </div>
        )}

        {toast && (
          <div className="mx-3 mt-2.5 p-2.5 rounded-xl bg-[#093649] text-white text-xs font-bold flex items-center gap-2 shadow-md">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        <div className="p-3 space-y-2.5">
          {/* SCREEN 1: HOME / OVERVIEW */}
          {activeTab === 'home' && (
            <>
              {/* Greeting Banner */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between shadow-2xs">
                <div className="flex items-center gap-3">
                  <img src="/assets/admin_partner_banner.jpg" alt={partner.name} className="w-12 h-12 rounded-full object-cover border-2 border-emerald-500" />
                  <div>
                    <h2 className="text-base font-black text-slate-900">Hi, {partner.name || 'Rajesh Sharma'} 👋</h2>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <span>RS Constructions</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                  </div>
                </div>
                <Link to="/admin?section=partners" className="text-[11px] font-bold text-[#0B4EA2] bg-sky-50 px-2.5 py-1 rounded-lg">
                  Admin View
                </Link>
              </div>

              {/* Active Plan Green Card */}
              <div
                onClick={() => setActiveTab('plans')}
                className="rounded-2xl bg-gradient-to-r from-[#15803D] to-[#22C55E] text-white p-4 shadow-sm flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                    <Crown className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-sm">Premium Plan</span>
                      <span className="px-2 py-0.5 rounded-full bg-white text-emerald-800 text-[10px] font-bold">Active</span>
                    </div>
                    <div className="text-[11px] text-emerald-50 mt-0.5">Valid till: 28 Dec 2026 (30 Days Left)</div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5" />
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-2 gap-3">
                <div onClick={() => setActiveTab('leads')} className="bg-sky-50 border border-sky-100 rounded-2xl p-3.5 cursor-pointer">
                  <div className="text-xl font-black text-slate-900">{leads.filter(l => l.status === 'New').length}</div>
                  <div className="text-xs font-semibold text-slate-600 mt-0.5">New Leads Today</div>
                </div>
                <div onClick={() => setActiveTab('leads')} className="bg-emerald-50 border border-emerald-100 rounded-2xl p-3.5 cursor-pointer">
                  <div className="text-xl font-black text-slate-900">{leads.length + 83}</div>
                  <div className="text-xs font-semibold text-slate-600 mt-0.5">Total Leads</div>
                </div>
                <div onClick={() => setActiveTab('analytics')} className="bg-purple-50 border border-purple-100 rounded-2xl p-3.5 cursor-pointer">
                  <div className="text-xl font-black text-slate-900">1,240</div>
                  <div className="text-xs font-semibold text-slate-600 mt-0.5">Profile Views</div>
                </div>
                <div onClick={() => setActiveTab('reviews')} className="bg-amber-50 border border-amber-100 rounded-2xl p-3.5 cursor-pointer">
                  <div className="text-xl font-black text-slate-900 flex items-center gap-1">4.8 <Star className="w-4 h-4 fill-amber-400 text-amber-400" /></div>
                  <div className="text-xs font-semibold text-slate-600 mt-0.5">128 Reviews</div>
                </div>
              </div>

              {/* Quick Actions (8 Tiles) */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-slate-900">Quick Actions</h3>
                  <button onClick={() => setActiveTab('profile')} className="text-xs font-bold text-[#0B4EA2]">View All &gt;</button>
                </div>
                <div className="grid grid-cols-4 gap-2.5 text-center text-[11px] font-bold">
                  {[
                    { key: 'services', label: 'My Services', icon: Wrench, cls: 'bg-sky-50 text-[#0B4EA2]' },
                    { key: 'portfolio', label: 'Portfolio', icon: ImageIcon, cls: 'bg-purple-50 text-purple-700' },
                    { key: 'profile', label: 'KYC', icon: ShieldCheck, cls: 'bg-emerald-50 text-emerald-700' },
                    { key: 'analytics', label: 'Analytics', icon: BarChart3, cls: 'bg-indigo-50 text-indigo-700' },
                    { key: 'reviews', label: 'Reviews', icon: Star, cls: 'bg-amber-50 text-amber-600' },
                    { key: 'earnings', label: 'Earnings', icon: Wallet, cls: 'bg-orange-50 text-orange-600' },
                    { key: 'support', label: 'Support', icon: LifeBuoy, cls: 'bg-cyan-50 text-cyan-700' },
                    { key: 'support', label: 'Alerts', icon: Bell, cls: 'bg-rose-50 text-rose-600' }
                  ].map(q => {
                    const Icon = q.icon;
                    return (
                      <button
                        key={q.label}
                        onClick={() => setActiveTab(q.key as PartnerTabKey)}
                        className={`p-3 rounded-xl border border-slate-100 flex flex-col items-center gap-1.5 ${q.cls}`}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="text-slate-700 leading-tight">{q.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* SCREEN 2: LEADS */}
          {activeTab === 'leads' && (
            <div className="space-y-3">
              <h2 className="text-lg font-black text-slate-900">Leads</h2>
              <div className="grid grid-cols-4 gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 text-[11px] font-bold">
                {(['New', 'Contacted', 'Converted', 'Closed'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setLeadFilter(tab)}
                    className={`py-2 rounded-xl transition-all ${leadFilter === tab ? 'bg-[#0B4EA2] text-white' : 'text-slate-600'}`}
                  >
                    {tab} ({leads.filter(l => l.status === tab).length})
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {filteredLeads.map(l => (
                  <div key={l.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-black text-slate-900 text-sm">{l.customerName}</h4>
                        <div className="text-[11px] text-slate-400">{l.date}</div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-600 font-bold text-[10px]">{l.status}</span>
                    </div>
                    <div className="text-xs text-slate-700 space-y-1">
                      <div><strong className="text-slate-900">Req:</strong> {l.requirement}</div>
                      <div className="flex items-center gap-1 text-slate-500"><MapPin className="w-3.5 h-3.5" /> {l.location}</div>
                      <div><strong className="text-slate-900">Budget:</strong> {l.budget}</div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs font-bold">
                      <a href={`tel:${l.customerMobile}`} className="py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 flex items-center justify-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-[#0B4EA2]" /> Call
                      </a>
                      <a
                        href={`https://wa.me/${String(l.customerMobile).replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hi ${l.customerName}, I am contacting you from BuildMitra regarding ${l.requirement}.`)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="py-2 rounded-xl bg-[#16A34A] text-white flex items-center justify-center gap-1"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                      </a>
                      <select
                        value={l.status}
                        onChange={e => handleUpdateLeadStatus(l.id, e.target.value)}
                        className="py-2 px-2 rounded-xl bg-[#0B4EA2] text-white font-bold text-[11px] focus:outline-none"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Converted">Converted</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SCREEN 3: MY SERVICES */}
          {activeTab === 'services' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-slate-900">My Services</h2>
                <button onClick={() => setAddServiceOpen(true)} className="px-3.5 py-2 rounded-xl bg-[#0B4EA2] text-white text-xs font-bold flex items-center gap-1">
                  <Plus className="w-4 h-4" /> Add Service
                </button>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1">
                {['All', 'Contractor', 'Plumber', 'Electrical'].map(cat => (
                  <button key={cat} onClick={() => setServiceFilter(cat)} className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ${serviceFilter === cat ? 'bg-[#0B4EA2] text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>
                    {cat}
                  </button>
                ))}
              </div>

              {addServiceOpen && (
                <form
                  onSubmit={e => {
                    e.preventDefault();
                    if (!newSvc.name) return;
                    setMyServices(prev => [{ id: `SRV-${Date.now()}`, ...newSvc, active: true, image: '/assets/services.jpg' }, ...prev]);
                    setAddServiceOpen(false);
                    setNewSvc({ name: '', category: 'Construction', price: '', unit: 'Sq.Ft', area: 'Hyderabad' });
                    showToast('Service added to your profile!');
                  }}
                  className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5 text-xs"
                >
                  <div className="font-bold text-slate-900">Add New Service</div>
                  <input required placeholder="Service Name" value={newSvc.name} onChange={e => setNewSvc({ ...newSvc, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                  <div className="grid grid-cols-2 gap-2">
                    <input required placeholder="Starting Price (₹)" value={newSvc.price} onChange={e => setNewSvc({ ...newSvc, price: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200" />
                    <input placeholder="Area Served" value={newSvc.area} onChange={e => setNewSvc({ ...newSvc, area: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200" />
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setAddServiceOpen(false)} className="flex-1 py-2 rounded-xl bg-slate-100 font-bold">Cancel</button>
                    <button type="submit" className="flex-1 py-2 rounded-xl bg-[#0B4EA2] text-white font-bold">Save Service</button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {filteredServices.map(s => (
                  <div key={s.id} className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-2xs space-y-3">
                    <div className="flex items-start gap-3">
                      <img src={s.image} alt={s.name} className="w-20 h-16 rounded-xl object-cover shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-black text-slate-900 text-sm truncate">{s.name}</h4>
                          <label className="inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={s.active}
                              onChange={() => setMyServices(prev => prev.map(x => (x.id === s.id ? { ...x, active: !x.active } : x)))}
                              className="w-4 h-4 accent-emerald-600"
                            />
                          </label>
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5">Starting from: <strong className="text-slate-900">₹ {s.price} / {s.unit}</strong></div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5"><MapPin className="w-3 h-3" /> {s.area}</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                      <button onClick={() => showToast(`Editing ${s.name}`)} className="py-1.5 rounded-xl bg-sky-50 text-[#0B4EA2] flex items-center justify-center gap-1"><Edit3 className="w-3.5 h-3.5" /> Edit</button>
                      <button onClick={() => setMyServices(prev => prev.filter(x => x.id !== s.id))} className="py-1.5 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center gap-1"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SCREEN 4: SUBSCRIPTION PLANS */}
          {activeTab === 'plans' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-slate-900">Subscription</h2>
                <button onClick={() => setActiveTab('earnings')} className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold">
                  Payment History
                </button>
              </div>

              <div className="bg-gradient-to-r from-[#093649] to-[#0E5668] text-white rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-teal-200">Your Current Plan</div>
                  <div className="font-black text-base flex items-center gap-2 mt-0.5">
                    <span>Premium Plan</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px]">Active</span>
                  </div>
                  <div className="text-[11px] text-teal-100 mt-0.5">Valid till: 28 Dec 2026 (30 Days Left)</div>
                </div>
                <Crown className="w-8 h-8 text-amber-300" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {plans.map((pl: any) => {
                  const pVal = Number(pl.price ?? pl.amount ?? 0);
                  const isSel = selectedPlanId === pl.id;
                  return (
                    <div
                      key={pl.id}
                      onClick={() => setSelectedPlanId(pl.id)}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all bg-white ${isSel ? 'border-[#0B4EA2] ring-2 ring-sky-100' : 'border-slate-200'}`}
                    >
                      <div className="font-black text-sm text-slate-900">{pl.name}</div>
                      <div className="text-[11px] text-slate-500">{pl.duration}</div>
                      <div className="text-xl font-black text-[#0B4EA2] my-2">₹ {pVal.toLocaleString('en-IN')}</div>
                      <ul className="space-y-1 text-[11px] text-slate-600">
                        {(pl.features || []).slice(0, 4).map((f: string) => <li key={f}>✓ {f}</li>)}
                      </ul>
                    </div>
                  );
                })}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-3.5 flex gap-2">
                <input value={couponCode} onChange={e => setCouponCode(e.target.value)} placeholder="Have a coupon code? (Try MITRA20)" className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                <button onClick={handleApplyCoupon} className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold">Apply</button>
              </div>

              <button onClick={handleUpgradePlan} className="w-full py-3 rounded-full bg-[#0B4EA2] hover:bg-[#093d80] text-white font-bold text-sm shadow-md">
                Upgrade / Renew Plan →
              </button>
            </div>
          )}

          {/* SCREEN 5: PROFILE & KYC */}
          {activeTab === 'profile' && (
            <div className="space-y-4">
              <h2 className="text-lg font-black text-slate-900">Profile & KYC</h2>
              <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src="/assets/admin_partner_banner.jpg" alt="Profile" className="w-12 h-12 rounded-full object-cover" />
                    <div>
                      <div className="font-black text-slate-900">{partner.name || 'Rajesh Sharma'}</div>
                      <div className="text-xs text-slate-500">RS Constructions • Hyderabad</div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs">✓ Verified</span>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-slate-600">Profile Completion</span>
                    <span className="text-emerald-600">85%</span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: '85%' }} />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 text-xs font-bold">
                {[
                  { label: 'Business & Contact Details', tab: 'home' },
                  { label: 'KYC & Documents', tab: 'profile', badge: 'Verified' },
                  { label: 'Portfolio (12 Projects)', tab: 'portfolio' },
                  { label: 'Reviews & Ratings (4.8 ★)', tab: 'reviews' },
                  { label: 'Earnings & Payments', tab: 'earnings' },
                  { label: 'Support & Help', tab: 'support' }
                ].map(item => (
                  <button key={item.label} onClick={() => setActiveTab(item.tab as PartnerTabKey)} className="w-full p-3.5 flex items-center justify-between hover:bg-slate-50">
                    <span className="text-slate-800">{item.label}</span>
                    <div className="flex items-center gap-2">
                      {item.badge && <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px]">{item.badge}</span>}
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ADDITIONAL SOW SCREENS: PORTFOLIO, REVIEWS, EARNINGS, ANALYTICS, SUPPORT */}
          {activeTab === 'portfolio' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <h2 className="text-base font-black text-slate-900">Portfolio Gallery</h2>
              <div className="grid grid-cols-2 gap-3">
                <img src="/assets/building_construction_site.jpg" alt="Project 1" className="w-full h-32 rounded-xl object-cover" />
                <img src="/assets/admin_hero_villa.jpg" alt="Project 2" className="w-full h-32 rounded-xl object-cover" />
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-3">
              <h2 className="text-base font-black text-slate-900">Reviews & Ratings</h2>
              {reviews.map(r => (
                <div key={r.id} className="bg-white rounded-2xl border border-slate-200 p-4 text-xs space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>{r.customerName}</span>
                    <span className="text-amber-600">★ {r.rating}</span>
                  </div>
                  <p className="text-slate-600">{r.comment}</p>
                  {r.reply && <div className="p-2 rounded-lg bg-slate-50 text-slate-700">Reply: {r.reply}</div>}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'earnings' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 text-xs">
              <h2 className="text-base font-black text-slate-900">Earnings & Subscription Invoices</h2>
              <div className="p-3 rounded-xl bg-slate-50 flex justify-between">
                <div><div className="font-bold">Premium Plan Invoice</div><div className="text-slate-400">INV-BM-2026-102</div></div>
                <span className="font-black text-emerald-600">₹ 5,999</span>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 text-xs">
              <h2 className="text-base font-black text-slate-900">Performance Analytics</h2>
              <p className="text-slate-600">Profile Views: <strong>1,240</strong> • Lead Conversion Rate: <strong>44.2%</strong></p>
            </div>
          )}

          {activeTab === 'support' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 text-xs">
              <h2 className="text-base font-black text-slate-900">Notifications & Support</h2>
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-100">Need help? Email <strong>support@buildmitra.com</strong> or call <strong>+91 98450 00001</strong>.</div>
            </div>
          )}
        </div>

        {/* Bottom Navigation Bar (image copy 41.png) */}
        <nav className="fixed bottom-0 inset-x-0 max-w-3xl mx-auto bg-white border-t border-slate-200 px-2 py-1.5 flex items-center justify-around z-40">
          {[
            { key: 'home', label: 'Home', icon: Home },
            { key: 'leads', label: 'Leads', icon: FileText },
            { key: 'services', label: 'Services', icon: Layers },
            { key: 'plans', label: 'Plans', icon: Crown },
            { key: 'profile', label: 'Profile', icon: User }
          ].map(item => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key as PartnerTabKey)}
                className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-bold ${
                  active ? 'bg-[#0B4EA2] text-white' : 'text-slate-500'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
export default PartnerDashboardPage;
