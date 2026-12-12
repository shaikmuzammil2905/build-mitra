import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  CheckCircle2,
  Crown,
  Edit3,
  Eye,
  Home,
  LogOut,
  MessageCircle,
  Phone,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  Users,
  Wrench,
  ArrowRight,
  MapPin,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';

type TabKey = 'home' | 'leads' | 'services' | 'subscription' | 'profile';

interface ServiceItem {
  id: string;
  name: string;
  price: string;
  unit: string;
  area: string;
  active: boolean;
}

interface LeadItem {
  id: string;
  customerName: string;
  customerPhone: string;
  requirement: string;
  location: string;
  date: string;
  status: 'New' | 'Contacted' | 'Converted' | 'Closed';
  source: 'Call' | 'WhatsApp' | 'Enquiry';
}

interface PlanCard {
  id: string;
  name: string;
  price: number;
  duration: string;
  popular?: boolean;
  features: string[];
}

const DEFAULT_PLANS: PlanCard[] = [
  {
    id: 'basic',
    name: 'Basic',
    price: 999,
    duration: 'Year',
    features: ['Business listing', 'Up to 30 leads/yr', 'Basic profile card'],
  },
  {
    id: 'business_plus',
    name: 'Business Plus',
    price: 1999,
    duration: 'Year',
    popular: true,
    features: ['Priority search rank', 'Portfolio gallery', 'Up to 150 leads/yr', 'Verified badge'],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 3999,
    duration: 'Year',
    features: ['Unlimited leads', 'Featured top slot', 'Full analytics', 'Dedicated support'],
  },
];

const INITIAL_SERVICES: ServiceItem[] = [
  { id: 's1', name: 'Interior Painting', price: '₹18', unit: 'sq.ft', area: 'Hyderabad', active: true },
  { id: 's2', name: 'Exterior Waterproofing', price: '₹32', unit: 'sq.ft', area: 'Hyderabad', active: true },
  { id: 's3', name: 'Civil Masonry & Plaster', price: '₹45', unit: 'sq.ft', area: 'Gachibowli', active: true },
];

const INITIAL_LEADS: LeadItem[] = [
  {
    id: 'l1',
    customerName: 'Vikram Reddy',
    customerPhone: '+91 98490 11223',
    requirement: '3BHK Interior Painting & Texture',
    location: 'Madhapur, Hyderabad',
    date: 'Today, 10:40 AM',
    status: 'New',
    source: 'WhatsApp',
  },
  {
    id: 'l2',
    customerName: 'Ananya Sharma',
    customerPhone: '+91 97012 44556',
    requirement: 'Terrace Waterproofing (1800 sq.ft)',
    location: 'Jubilee Hills, Hyderabad',
    date: 'Yesterday',
    status: 'Contacted',
    source: 'Call',
  },
  {
    id: 'l3',
    customerName: 'Suresh Nair',
    customerPhone: '+91 99850 77889',
    requirement: 'Villa Exterior Repainting',
    location: 'Kondapur, Hyderabad',
    date: '2 days ago',
    status: 'Converted',
    source: 'Enquiry',
  },
];

export default function PartnerDashboardPage() {
  const navigate = useNavigate();
  const { partner, notifications, markNotificationRead } = useApp();

  const savedOnboarding = (() => {
    try {
      const raw = localStorage.getItem('bm_partner_onboarding');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showAddServiceModal, setShowAddServiceModal] = useState(false);
  const [editingPhoneModal, setEditingPhoneModal] = useState<'call' | 'whatsapp' | null>(null);
  const [tempNumber, setTempNumber] = useState('');

  // Business Profile state
  const [businessName, setBusinessName] = useState(
    savedOnboarding?.businessName || partner?.name || 'Sri Sai Painting & Civil Works'
  );
  const [ownerName, setOwnerName] = useState(savedOnboarding?.fullName || 'Ramesh Kumar');
  const [category, setCategory] = useState(
    savedOnboarding?.category || partner?.serviceCategory || 'Painting & Civil Works'
  );
  const [city, setCity] = useState(savedOnboarding?.city || 'Hyderabad');
  const [phone, setPhone] = useState(savedOnboarding?.phone || partner?.phone || '+91 98765 43210');
  const [whatsapp, setWhatsapp] = useState(savedOnboarding?.whatsapp || '+91 98765 43210');
  const [email, setEmail] = useState(savedOnboarding?.email || partner?.email || 'srisai.works@gmail.com');
  const [profileSavedMsg, setProfileSavedMsg] = useState('');

  // Services
  const [services, setServices] = useState<ServiceItem[]>(() => {
    if (Array.isArray(savedOnboarding?.services) && savedOnboarding.services.length > 0) {
      return savedOnboarding.services.map((name: string, i: number) => ({
        id: `onb-${i}`,
        name,
        price: '₹25',
        unit: 'sq.ft',
        area: savedOnboarding.city || 'Hyderabad',
        active: true,
      }));
    }
    return INITIAL_SERVICES;
  });
  const [newSvcName, setNewSvcName] = useState('');
  const [newSvcPrice, setNewSvcPrice] = useState('₹25');
  const [newSvcUnit, setNewSvcUnit] = useState('sq.ft');

  // Leads
  const [leads, setLeads] = useState<LeadItem[]>(INITIAL_LEADS);
  const [leadFilter, setLeadFilter] = useState<'All' | LeadItem['status']>('All');

  // Plans & Subscription
  const [plans, setPlans] = useState<PlanCard[]>(DEFAULT_PLANS);
  const [activePlanId, setActivePlanId] = useState('business_plus');
  const [subFeedback, setSubFeedback] = useState('');

  useEffect(() => {
    api
      .getLeads(partner?.id)
      .then((res) => {
        if (Array.isArray(res) && res.length > 0) {
          setLeads(
            res.map((l: any) => ({
              id: l.id,
              customerName: l.customerName || 'Customer',
              customerPhone: l.customerPhone || '+91 98000 00000',
              requirement: l.requirement || l.serviceName || 'Service Enquiry',
              location: l.location || 'Hyderabad',
              date: l.createdAt ? new Date(l.createdAt).toLocaleDateString() : 'Recent',
              status: l.status || 'New',
              source: 'Enquiry',
            }))
          );
        }
      })
      .catch(() => {});

    api
      .getSubscriptionPlans()
      .then((res) => {
        if (Array.isArray(res) && res.length >= 3) {
          setPlans(
            res.slice(0, 3).map((p: any, i: number) => ({
              id: p.id || `plan-${i}`,
              name: p.name,
              price: Number(p.price) || 999,
              duration: p.duration || 'Year',
              popular: i === 1,
              features: Array.isArray(p.features) ? p.features : ['Verified Partner Listing'],
            }))
          );
        }
      })
      .catch(() => {});
  }, [partner?.id]);

  const unreadCount = notifications?.filter((n) => !n.read).length || 3;
  const activePlan = plans.find((p) => p.id === activePlanId) || plans[1];

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSvcName.trim()) return;
    setServices((prev) => [
      ...prev,
      {
        id: `svc-${Date.now()}`,
        name: newSvcName.trim(),
        price: newSvcPrice || '₹25',
        unit: newSvcUnit || 'sq.ft',
        area: city,
        active: true,
      },
    ]);
    setNewSvcName('');
    setShowAddServiceModal(false);
  };

  const handleDeleteService = (id: string) => {
    setServices((prev) => prev.filter((s) => s.id !== id));
  };

  const handleLeadStatusChange = async (leadId: string, nextStatus: LeadItem['status']) => {
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status: nextStatus } : l)));
    try {
      await api.updateLeadStatus(leadId, nextStatus);
    } catch {
      // Local state already updated
    }
  };

  const handleSelectPlan = async (plan: PlanCard) => {
    setSubFeedback('');
    try {
      await api.createPartnerSubOrder(partner?.id || 'partner-1', plan.id);
    } catch {
      // Fallback for offline preview
    }
    setActivePlanId(plan.id);
    setSubFeedback(`Active plan updated to ${plan.name} (₹${plan.price.toLocaleString('en-IN')}/${plan.duration}).`);
  };

  const handleSavePhone = () => {
    if (!tempNumber.trim()) return;
    if (editingPhoneModal === 'call') setPhone(tempNumber.trim());
    if (editingPhoneModal === 'whatsapp') setWhatsapp(tempNumber.trim());
    setEditingPhoneModal(null);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem(
      'bm_partner_onboarding',
      JSON.stringify({
        fullName: ownerName,
        businessName,
        category,
        city,
        phone,
        whatsapp,
        email,
        services: services.map((s) => s.name),
      })
    );
    setProfileSavedMsg('Partner profile updated successfully!');
    setTimeout(() => setProfileSavedMsg(''), 3000);
  };

  const filteredLeads = leadFilter === 'All' ? leads : leads.filter((l) => l.status === leadFilter);

  return (
    <div className="min-h-screen bg-[#F3F5F9] pb-24">
      {/* Top Partner App Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 shadow-xs">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/logo.png"
              alt="BuildMitra"
              className="h-8 w-auto object-contain"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base tracking-tight text-[#1E3A8A]">
                  BUILD<span className="text-[#EF4444]">MITRA</span>
                </span>
              </div>
              <p className="text-[11px] font-semibold text-slate-500 -mt-0.5">Partner Dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifications(!showNotifications)}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 relative transition"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50 space-y-2">
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                    <span className="text-xs font-extrabold text-slate-900">Notifications</span>
                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      className="text-slate-400 hover:text-slate-700"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {(notifications && notifications.length > 0
                    ? notifications.slice(0, 3)
                    : [
                        { id: 'n1', title: 'New WhatsApp Lead', message: 'Vikram Reddy enquired for 3BHK Painting', timestamp: 'Just now', read: false },
                        { id: 'n2', title: 'KYC Verified', message: 'Your partner profile is verified on BuildMitra.', timestamp: '1d ago', read: false },
                      ]
                  ).map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markNotificationRead && markNotificationRead(n.id)}
                      className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50/50 cursor-pointer text-xs"
                    >
                      <p className="font-bold text-slate-800">{n.title}</p>
                      <p className="text-slate-500 text-[11px] mt-0.5">{n.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="w-9 h-9 rounded-full overflow-hidden border-2 border-[#2563EB]/30 shadow-xs"
              aria-label="Open profile"
            >
              <img
                src="/assets/partner_shop_avatar.jpg"
                alt={businessName}
                className="w-full h-full object-cover"
              />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-3.5 sm:px-6 pt-4 space-y-4">
        {/* HOME TAB (Matches image copy 44.png) */}
        {activeTab === 'home' && (
          <>
            {/* Shopfront Profile Card */}
            <section className="bg-white rounded-3xl p-4 sm:p-5 shadow-xs border border-slate-200/70 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="relative shrink-0">
                    <img
                      src="/assets/partner_shop_avatar.jpg"
                      alt={businessName}
                      className="w-16 h-16 rounded-2xl object-cover border border-amber-200 bg-amber-50"
                    />
                    <span
                      title="Verified Partner"
                      className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#10B981] text-white border-2 border-white flex items-center justify-center shadow-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div>
                    <h1 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                      {businessName}
                    </h1>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      {category} · {city}
                    </p>
                    <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-[#059669] text-[10px] font-bold border border-emerald-200">
                      <ShieldCheck className="w-3 h-3" />
                      Verified Partner
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#2563EB] text-xs font-bold flex items-center gap-1 shrink-0 transition"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
              </div>

              {/* Call & WhatsApp Quick Chips */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                    <Phone className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>{phone}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setTempNumber(phone);
                      setEditingPhoneModal('call');
                    }}
                    className="text-slate-400 hover:text-[#2563EB] p-1"
                    aria-label="Edit call number"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-emerald-50/60 border border-emerald-200/70">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
                    <MessageCircle className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>WhatsApp: {whatsapp}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setTempNumber(whatsapp);
                      setEditingPhoneModal('whatsapp');
                    }}
                    className="text-emerald-600 hover:text-emerald-800 p-1"
                    aria-label="Edit WhatsApp number"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </section>

            {/* 4 KPI Stats Grid */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                {
                  label: 'Total Enquiries',
                  value: String(121 + leads.length),
                  icon: Users,
                  bg: 'bg-blue-50 text-[#2563EB]',
                  onClick: () => setActiveTab('leads'),
                },
                {
                  label: 'Calls',
                  value: '36',
                  icon: Phone,
                  bg: 'bg-emerald-50 text-[#10B981]',
                  onClick: () => setActiveTab('leads'),
                },
                {
                  label: 'WhatsApp Leads',
                  value: '48',
                  icon: MessageCircle,
                  bg: 'bg-green-50 text-green-600',
                  onClick: () => setActiveTab('leads'),
                },
                {
                  label: 'Profile Views',
                  value: '372',
                  icon: Eye,
                  bg: 'bg-purple-50 text-purple-600',
                  onClick: () => setActiveTab('profile'),
                },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={stat.onClick}
                    className="bg-white rounded-2xl p-3.5 shadow-xs border border-slate-200/70 text-left hover:border-blue-300 transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-500">{stat.label}</span>
                      <div className={`w-7 h-7 rounded-xl flex items-center justify-center ${stat.bg}`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                    </div>
                    <p className="text-2xl font-extrabold text-slate-900 mt-1.5">{stat.value}</p>
                  </button>
                );
              })}
            </section>

            {/* My Services Row */}
            <section className="bg-white rounded-3xl p-4 sm:p-5 shadow-xs border border-slate-200/70 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                  My Services ({services.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAddServiceModal(true)}
                  className="px-3 py-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold flex items-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Service</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {services.map((svc) => (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => setActiveTab('services')}
                    className="px-3.5 py-2 rounded-full bg-slate-100 hover:bg-blue-50 text-slate-800 hover:text-[#2563EB] text-xs font-semibold border border-slate-200/80 transition"
                  >
                    {svc.name} · <span className="font-bold">{svc.price}</span>/{svc.unit}
                  </button>
                ))}
              </div>
            </section>

            {/* Active Plan Green Gradient Card */}
            <section className="rounded-3xl p-4 sm:p-5 bg-gradient-to-br from-[#059669] to-[#10B981] text-white shadow-md shadow-emerald-600/20 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Crown className="w-5 h-5 text-amber-300" />
                  <h2 className="text-sm sm:text-base font-extrabold">
                    Active Plan: {activePlan.name}
                  </h2>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-bold">
                  Active
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-emerald-50">
                <div>
                  <span className="opacity-80">Valid Till: </span>
                  <span className="font-bold text-white">12 Dec 2027</span>
                </div>
                <div>
                  <span className="opacity-80">Days Left: </span>
                  <span className="font-bold text-white">365 Days</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  Upcoming Renewal
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('subscription')}
                  className="px-4 py-2 rounded-xl bg-white text-[#059669] hover:bg-emerald-50 text-xs font-extrabold shadow-xs transition"
                >
                  Renew Plan
                </button>
              </div>
            </section>

            {/* Subscription Plans 3-Column Section */}
            <section className="bg-white rounded-3xl p-4 sm:p-5 shadow-xs border border-slate-200/70 space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                  Subscription Plans
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('subscription')}
                  className="text-xs font-bold text-[#2563EB] hover:underline flex items-center gap-1"
                >
                  <span>View All Plans</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {plans.map((plan) => {
                  const isCurrent = plan.id === activePlanId;
                  return (
                    <div
                      key={plan.id}
                      className={`rounded-2xl p-4 border flex flex-col justify-between transition ${
                        isCurrent
                          ? 'border-[#10B981] bg-emerald-50/40 ring-2 ring-[#10B981]/20'
                          : 'border-slate-200 bg-slate-50/40 hover:border-blue-300'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1">
                          <h3 className="text-sm font-extrabold text-slate-900">{plan.name}</h3>
                          {isCurrent ? (
                            <span className="px-2 py-0.5 rounded-full bg-[#10B981] text-white text-[10px] font-bold">
                              Active Plan
                            </span>
                          ) : plan.popular ? (
                            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-[#2563EB] text-[10px] font-bold">
                              Popular
                            </span>
                          ) : null}
                        </div>

                        <p className="mt-2 text-xl font-extrabold text-slate-900">
                          ₹{plan.price.toLocaleString('en-IN')}
                          <span className="text-xs font-semibold text-slate-500">
                            {' '}
                            / {plan.duration}
                          </span>
                        </p>

                        <ul className="mt-3 space-y-1.5">
                          {plan.features.map((feat) => (
                            <li key={feat} className="flex items-center gap-1.5 text-[11px] text-slate-600">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectPlan(plan)}
                        className={`mt-4 w-full py-2 rounded-xl text-xs font-bold transition ${
                          isCurrent
                            ? 'bg-[#10B981] text-white'
                            : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                        }`}
                      >
                        {isCurrent ? 'Current Plan' : 'Choose Plan'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {/* LEADS TAB */}
        {activeTab === 'leads' && (
          <section className="space-y-3.5">
            <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/70 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h1 className="text-lg font-extrabold text-slate-900">Customer Leads</h1>
                  <p className="text-xs text-slate-500">
                    Call or WhatsApp leads directly and update lead status.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(['All', 'New', 'Contacted', 'Converted', 'Closed'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setLeadFilter(status)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                        leadFilter === status
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {filteredLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="bg-white rounded-2xl p-4 border border-slate-200/70 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">{lead.customerName}</h3>
                      <p className="text-xs font-semibold text-[#2563EB] mt-0.5">
                        {lead.requirement}
                      </p>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3" />
                        {lead.location} · {lead.date}
                      </p>
                    </div>
                    <select
                      value={lead.status}
                      onChange={(e) =>
                        handleLeadStatusChange(lead.id, e.target.value as LeadItem['status'])
                      }
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800 focus:outline-none"
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Converted">Converted</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <a
                      href={`tel:${lead.customerPhone.replace(/\s+/g, '')}`}
                      className="flex-1 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#2563EB] text-xs font-bold flex items-center justify-center gap-1.5 transition"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call Customer</span>
                    </a>
                    <a
                      href={`https://wa.me/${lead.customerPhone.replace(/\D/g, '')}?text=${encodeURIComponent(
                        `Hello ${lead.customerName}, thank you for contacting ${businessName} via BuildMitra regarding "${lead.requirement}".`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 py-2 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SERVICES TAB */}
        {activeTab === 'services' && (
          <section className="space-y-3.5">
            <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/70 shadow-xs flex items-center justify-between">
              <div>
                <h1 className="text-lg font-extrabold text-slate-900">My Services</h1>
                <p className="text-xs text-slate-500">
                  Manage your service offerings and starting rates.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddServiceModal(true)}
                className="px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add Service</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {services.map((svc) => (
                <div
                  key={svc.id}
                  className="bg-white rounded-2xl p-4 border border-slate-200/70 shadow-xs flex items-center justify-between gap-3"
                >
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">{svc.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Starting at <span className="font-bold text-slate-800">{svc.price}</span> /{' '}
                      {svc.unit} · {svc.area}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteService(svc.id)}
                    className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 transition"
                    aria-label={`Remove ${svc.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SUBSCRIPTION TAB */}
        {activeTab === 'subscription' && (
          <section className="space-y-4">
            <div className="rounded-3xl p-5 bg-gradient-to-br from-[#059669] to-[#10B981] text-white shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-emerald-100 font-bold">
                    Current Subscription
                  </p>
                  <h1 className="text-xl font-extrabold mt-0.5">{activePlan.name}</h1>
                </div>
                <Crown className="w-7 h-7 text-amber-300" />
              </div>
              <p className="text-xs text-emerald-50 mt-2">
                Valid Till: <strong>12 Dec 2027</strong> · Verified Partner Listing &amp; Direct Leads Enabled
              </p>
            </div>

            {subFeedback && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{subFeedback}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {plans.map((plan) => {
                const isCurrent = plan.id === activePlanId;
                return (
                  <div
                    key={plan.id}
                    className={`bg-white rounded-2xl p-4 border shadow-xs flex flex-col justify-between ${
                      isCurrent ? 'border-[#10B981] ring-2 ring-[#10B981]/20' : 'border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-extrabold text-slate-900">{plan.name}</h3>
                        {isCurrent && (
                          <span className="px-2 py-0.5 rounded-full bg-[#10B981] text-white text-[10px] font-bold">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-2xl font-extrabold text-slate-900 mt-2">
                        ₹{plan.price.toLocaleString('en-IN')}
                        <span className="text-xs font-semibold text-slate-500">
                          {' '}
                          / {plan.duration}
                        </span>
                      </p>
                      <ul className="mt-3 space-y-2">
                        {plan.features.map((f) => (
                          <li key={f} className="flex items-center gap-2 text-xs text-slate-600">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectPlan(plan)}
                      className={`mt-5 w-full py-2.5 rounded-xl text-xs font-bold transition ${
                        isCurrent
                          ? 'bg-[#10B981] text-white'
                          : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                      }`}
                    >
                      {isCurrent ? 'Renew Current Plan' : 'Upgrade / Switch Plan'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* PROFILE TAB */}
        {activeTab === 'profile' && (
          <section className="bg-white rounded-3xl p-5 border border-slate-200/70 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-lg font-extrabold text-slate-900">Partner Profile &amp; KYC</h1>
                <p className="text-xs text-slate-500">Keep your business and contact info up to date.</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/partner/login')}
                className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>

            {profileSavedMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                {profileSavedMsg}
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Business / Firm Name
                  </label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Owner Full Name
                  </label>
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Primary Category
                  </label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Calling Number
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    WhatsApp Number
                  </label>
                  <input
                    type="text"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm transition"
              >
                Save Profile Changes
              </button>
            </form>
          </section>
        )}
      </main>

      {/* Add Service Modal */}
      {showAddServiceModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Add New Service</h3>
              <button
                type="button"
                onClick={() => setShowAddServiceModal(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddService} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Service Name
                </label>
                <input
                  type="text"
                  required
                  value={newSvcName}
                  onChange={(e) => setNewSvcName(e.target.value)}
                  placeholder="e.g. Royal Texture Painting"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Starting Price
                  </label>
                  <input
                    type="text"
                    value={newSvcPrice}
                    onChange={(e) => setNewSvcPrice(e.target.value)}
                    placeholder="₹25"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Unit</label>
                  <input
                    type="text"
                    value={newSvcUnit}
                    onChange={(e) => setNewSvcUnit(e.target.value)}
                    placeholder="sq.ft / job"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm"
              >
                Save Service
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Quick Phone / WhatsApp Edit Modal */}
      {editingPhoneModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">
              Update {editingPhoneModal === 'call' ? 'Calling Number' : 'WhatsApp Number'}
            </h3>
            <input
              type="text"
              value={tempNumber}
              onChange={(e) => setTempNumber(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditingPhoneModal(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePhone}
                className="flex-1 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5-Tab Bottom Navigation Bar (Matches image copy 44.png) */}
      <nav className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 shadow-[0_-4px_20px_rgba(15,23,42,0.06)]">
        <div className="max-w-5xl mx-auto grid grid-cols-5 h-16">
          {[
            { key: 'home' as const, label: 'Home', icon: Home },
            { key: 'leads' as const, label: 'Leads', badge: 12, icon: Briefcase },
            { key: 'services' as const, label: 'Services', icon: Wrench },
            { key: 'subscription' as const, label: 'Subscription', icon: Crown },
            { key: 'profile' as const, label: 'Profile', icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition ${
                  active ? 'text-[#2563EB]' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {tab.badge && (
                    <span className="absolute -top-1.5 -right-3 px-1.5 py-0.2 rounded-full bg-[#EF4444] text-white text-[9px] font-extrabold leading-tight">
                      {tab.badge}
                    </span>
                  )}
                </div>
                <span>{tab.label}</span>
                {active && (
                  <span className="absolute top-0 inset-x-4 h-0.5 rounded-full bg-[#2563EB]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
