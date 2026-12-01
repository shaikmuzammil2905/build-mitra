import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  LayoutGrid,
  Users,
  Layers,
  CreditCard,
  Box,
  FileText,
  Handshake,
  Search,
  Bell,
  HelpCircle,
  ChevronDown,
  Menu,
  X,
  Calendar,
  TrendingUp,
  Crown,
  Download,
  Plus,
  Eye,
  Edit3,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Share2,
  Sparkles,
  Megaphone,
  Tag,
  Image as ImageIcon,
  ShieldCheck,
  Filter,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Copy,
  Check,
  Percent,
  Clock,
  ExternalLink
} from 'lucide-react';
import { api, PartnerRecord } from '../services/api';
import { AreaLineChart, DonutChart, MiniSparkline } from '../components/admin/AdminCharts';
import {
  AdminUserItem,
  PlanItem,
  PricingConfig,
  UserProfileModal,
  AddUserModal,
  PlanModal,
  PricingSettingsModal
} from '../components/admin/AdminModals';

export type AdminSectionKey =
  | 'dashboard'
  | 'users'
  | 'subscriptions'
  | 'payments'
  | '3d_models'
  | 'calculator_pdfs'
  | 'partners';

type DateRangeKey = 'today' | 'week' | 'month' | 'year' | 'custom';

const SIDEBAR_ITEMS: { key: AdminSectionKey; label: string; icon: React.ElementType }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { key: 'users', label: 'Users', icon: Users },
  { key: 'subscriptions', label: 'Subscriptions', icon: Layers },
  { key: 'payments', label: 'Payments', icon: CreditCard },
  { key: '3d_models', label: '3D Models', icon: Box },
  { key: 'calculator_pdfs', label: 'Calculator PDFs', icon: FileText },
  { key: 'partners', label: 'Partners', icon: Handshake }
];

const INITIAL_USERS: AdminUserItem[] = [
  { id: 'USR-101', name: 'Ramesh Sharma', initials: 'RS', avatarBg: 'bg-blue-100 text-blue-700', phone: '+91 98765 43210', email: 'ramesh@buildmitra.com', registeredAt: '15 Oct 2026', lastLogin: '30 Nov 2026, 10:24 AM', status: 'Active', subscriptionStatus: 'Subscribed', plan: 'Pro Annual', planStart: '15 Oct 2026', planExpiry: '14 Oct 2027', amountPaid: 6000, renewal: 'Auto' },
  { id: 'USR-102', name: 'Priya Desai', initials: 'PD', avatarBg: 'bg-emerald-100 text-emerald-700', phone: '+91 91234 56789', email: 'priya@buildmitra.com', registeredAt: '02 Nov 2026', lastLogin: '30 Nov 2026, 09:11 AM', status: 'Active', subscriptionStatus: 'Subscribed', plan: 'Basic Monthly', planStart: '02 Nov 2026', planExpiry: '02 Dec 2026', amountPaid: 499, renewal: 'Manual' },
  { id: 'USR-103', name: 'Anil Kumar', initials: 'AK', avatarBg: 'bg-rose-100 text-rose-700', phone: '+91 99887 76655', email: 'anil.k@buildmitra.com', registeredAt: '20 Oct 2026', lastLogin: '25 Nov 2026, 04:20 PM', status: 'Blocked', subscriptionStatus: 'Non-Subscribed', plan: '—', planStart: '20 Oct 2026', planExpiry: '20 Nov 2026', amountPaid: 1000, renewal: 'Auto' },
  { id: 'USR-104', name: 'Vikram Reddy', initials: 'VR', avatarBg: 'bg-indigo-100 text-indigo-700', phone: '+91 90000 12345', email: 'vikram.r@buildmitra.com', registeredAt: '10 Oct 2026', lastLogin: '28 Nov 2026, 05:20 PM', status: 'Active', subscriptionStatus: 'Subscribed', plan: 'Pro Annual', planStart: '10 Oct 2026', planExpiry: '09 Oct 2027', amountPaid: 6000, renewal: 'Auto' },
  { id: 'USR-105', name: 'Sneha Reddy', initials: 'SR', avatarBg: 'bg-purple-100 text-purple-700', phone: '+91 98888 76543', email: 'sneha.r@buildmitra.com', registeredAt: '05 Nov 2026', lastLogin: '28 Nov 2026, 04:10 PM', status: 'Active', subscriptionStatus: 'Subscribed', plan: 'Basic Monthly', planStart: '05 Nov 2026', planExpiry: '05 Dec 2026', amountPaid: 499, renewal: 'Manual' },
  { id: 'USR-106', name: 'Amit Mehta', initials: 'AM', avatarBg: 'bg-amber-100 text-amber-700', phone: '+91 97123 44556', email: 'amit.mehta@email.com', registeredAt: '03 Nov 2026', lastLogin: '22 Nov 2026, 11:48 AM', status: 'Inactive', subscriptionStatus: 'Non-Subscribed', plan: '—' }
];

const INITIAL_PLANS: PlanItem[] = [
  { id: 'PLAN-1', name: 'Pro Annual', amount: 6000, validity: '12 Months', subscribers: 3692, status: 'Active' },
  { id: 'PLAN-2', name: 'Pro Monthly', amount: 1000, validity: '1 Month', subscribers: 1844, status: 'Active' },
  { id: 'PLAN-3', name: 'Basic Monthly', amount: 499, validity: '1 Month', subscribers: 856, status: 'Active' }
];

const INITIAL_TRANSACTIONS = [
  { id: 'PAY_892174', user: 'Ramesh Sharma', initials: 'RS', avatarBg: 'bg-blue-100 text-blue-700', type: 'Subscription', planItem: 'Pro Annual', amount: 6000, method: 'UPI', date: '30 Nov 2026, 10:24 AM', status: 'Success' },
  { id: 'PAY_892173', user: 'Priya Desai', initials: 'PD', avatarBg: 'bg-emerald-100 text-emerald-700', type: 'Calculator PDF', planItem: 'Cost Estimation', amount: 299, method: 'Card', date: '30 Nov 2026, 09:11 AM', status: 'Success' },
  { id: 'PAY_892171', user: 'Anil Kumar', initials: 'AK', avatarBg: 'bg-rose-100 text-rose-700', type: '3D Model', planItem: 'Villa Design 3D', amount: 1499, method: 'Net Banking', date: '29 Nov 2026, 07:45 PM', status: 'Success' },
  { id: 'PAY_892170', user: 'Vikram Reddy', initials: 'VR', avatarBg: 'bg-indigo-100 text-indigo-700', type: 'Subscription', planItem: 'Pro Monthly', amount: 1000, method: 'UPI', date: '28 Nov 2026, 05:20 PM', status: 'Failed' },
  { id: 'REF_892169', user: 'Sneha Reddy', initials: 'SR', avatarBg: 'bg-purple-100 text-purple-700', type: 'Refund', planItem: '3D Model Download', amount: 1499, method: 'Wallet', date: '28 Nov 2026, 04:10 PM', status: 'Refunded' }
];

const INITIAL_3D_MODELS = [
  { id: 'BM3D-10458', name: 'G+1 Modern Villa', user: 'Ramesh Sharma', initials: 'RS', avatarBg: 'bg-blue-100 text-blue-700', projectType: 'Residential', style: 'Modern', floors: 'G+1', plotSize: '30 × 40 ft', area: '2,400 sq.ft', orientation: 'East', amount: 1499, paymentId: 'PAY_892174', date: '30 Nov 2026', time: '10:24 AM', status: 'Downloaded', previewImage: '/assets/admin_hero_villa.jpg' },
  { id: 'BM3D-10457', name: 'Contemporary Home', user: 'Priya Desai', initials: 'PD', avatarBg: 'bg-emerald-100 text-emerald-700', projectType: 'Residential', style: 'Contemporary', floors: 'G+2', plotSize: '40 × 60 ft', area: '3,200 sq.ft', orientation: 'North', amount: 1999, paymentId: 'PAY_892173', date: '29 Nov 2026', time: '09:11 AM', status: 'Downloaded', previewImage: '/assets/admin_3d_contemporary.jpg' },
  { id: 'BM3D-10456', name: 'Office Building', user: 'Anil Kumar', initials: 'AK', avatarBg: 'bg-rose-100 text-rose-700', projectType: 'Commercial', style: 'Glass Facade', floors: 'G+4', plotSize: '60 × 80 ft', area: '8,500 sq.ft', orientation: 'East', amount: 2999, paymentId: 'PAY_892171', date: '28 Nov 2026', time: '07:45 PM', status: 'Downloaded', previewImage: '/assets/admin_3d_office.jpg' }
];

const INITIAL_PDF_DOWNLOADS = [
  { id: 'PAY_892174', user: 'Ramesh Sharma', initials: 'RS', avatarBg: 'bg-blue-100 text-blue-700', phone: '+91 98765 43210', calcType: 'Building Cost Estimator', amount: 299, date: '30 Nov 2026, 10:24 AM', status: 'Success' },
  { id: 'PAY_892173', user: 'Priya Desai', initials: 'PD', avatarBg: 'bg-emerald-100 text-emerald-700', phone: '+91 91234 56789', calcType: 'Material Quantity Calculator', amount: 299, date: '30 Nov 2026, 09:11 AM', status: 'Success' },
  { id: 'PAY_892171', user: 'Anil Kumar', initials: 'AK', avatarBg: 'bg-purple-100 text-purple-700', phone: '+91 99887 76655', calcType: 'Slab Concrete Calculator', amount: 299, date: '29 Nov 2026, 07:45 PM', status: 'Success' },
  { id: 'FREE_892170', user: 'Vikram Reddy', initials: 'VR', avatarBg: 'bg-indigo-100 text-indigo-700', phone: '+91 90000 12345', calcType: 'Paint Quantity Calculator', amount: 0, date: '28 Nov 2026, 05:20 PM', status: 'Free' },
  { id: 'PAY_892169', user: 'Sneha Reddy', initials: 'SR', avatarBg: 'bg-teal-100 text-teal-700', phone: '+91 98888 76543', calcType: 'Flooring Calculator', amount: 299, date: '28 Nov 2026, 04:10 PM', status: 'Success' }
];

const INITIAL_AUDIT_LOGS = [
  { id: 'AUD-1', icon: 'price', text: 'Updated PDF download price to ₹299', actor: 'Admin', time: '30 Nov 2026, 10:24 AM' },
  { id: 'AUD-2', icon: 'banner', text: 'Added new banner: "New 3D Templates"', actor: 'Admin', time: '30 Nov 2026, 09:50 AM' },
  { id: 'AUD-3', icon: 'plan', text: 'Created new plan: Pro Monthly', actor: 'Admin', time: '29 Nov 2026, 06:15 PM' },
  { id: 'AUD-4', icon: 'commission', text: 'Commission changed: 10% → 12%', actor: 'Admin', time: '28 Nov 2026, 04:12 PM' }
];

export const AdminDashboardPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const mainRef = useRef<HTMLElement>(null);

  const validSections: AdminSectionKey[] = ['dashboard', 'users', 'subscriptions', 'payments', '3d_models', 'calculator_pdfs', 'partners'];
  const paramSection = searchParams.get('section') as AdminSectionKey | null;
  const [activeSection, setActiveSection] = useState<AdminSectionKey>(
    paramSection && validSections.includes(paramSection) ? paramSection : 'dashboard'
  );

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [dateRange, setDateRange] = useState<DateRangeKey>('month');
  const [customDates, setCustomDates] = useState({ from: '2026-11-01', to: '2026-11-30' });
  const [showCustomDateModal, setShowCustomDateModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Core Interactive State
  const [users, setUsers] = useState<AdminUserItem[]>(INITIAL_USERS);
  const [plans, setPlans] = useState<PlanItem[]>(INITIAL_PLANS);
  const [transactions] = useState(INITIAL_TRANSACTIONS);
  const [models3D, setModels3D] = useState(INITIAL_3D_MODELS);
  const [selectedModel, setSelectedModel] = useState(INITIAL_3D_MODELS[0]);
  const [pdfDownloads, setPdfDownloads] = useState(INITIAL_PDF_DOWNLOADS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [partners, setPartners] = useState<PartnerRecord[]>([
    { id: 'PTR-1001', userId: 'USR-PTR-1001', name: 'Ramesh Kumar', businessName: 'Ramesh Quality Painters & Finishers', phone: '+91 98450 11223', email: 'ramesh.paint@gmail.com', category: 'Painters', experienceYears: 8, serviceLocations: ['Hyderabad', 'Gachibowli'], status: 'Pending Approval', documents: [], subscriptionPlan: 'Professional', subscriptionStatus: 'Trial', registeredAt: '2026-11-28' },
    { id: 'PTR-1002', userId: 'USR-PTR-1002', name: 'Suresh Varma', businessName: 'Varma Civil & Structural Infra', phone: '+91 97000 88990', email: 'suresh@varmainfra.com', category: 'Civil Contractors', experienceYears: 12, serviceLocations: ['Bengaluru', 'Whitefield'], status: 'Approved', documents: [], subscriptionPlan: 'Pro Annual', subscriptionStatus: 'Active', registeredAt: '2026-11-15' },
    { id: 'PTR-1003', userId: 'USR-PTR-1003', name: 'Ar. Rajesh Nambiar', businessName: 'Studio Nambiar Architects', phone: '+91 98451 99887', email: 'rajesh@nambiararch.com', category: 'Architects', experienceYears: 14, serviceLocations: ['Bengaluru', 'Indiranagar'], status: 'Approved', documents: [], subscriptionPlan: 'Pro Annual', subscriptionStatus: 'Active', registeredAt: '2026-11-10' }
  ]);

  const [pricingConfig, setPricingConfig] = useState<PricingConfig>({
    pdfPrice: 299,
    pdfFree: false,
    modelGenPrice: 1999,
    modelGenFree: false,
    modelDownloadPrice: 1499,
    modelDownloadFree: false,
    commissionType: 'percentage',
    commissionValue: 12
  });

  // Hero Banner & Announcements State
  const [heroSlide, setHeroSlide] = useState(0);
  const [banners, setBanners] = useState([
    { title: 'Build Smarter', highlight: 'Design Faster', subtitle: 'Generate 3D models, get instant cost estimates and download professional PDFs.', image: '/assets/admin_hero_villa.jpg' },
    { title: 'New 3D Templates', highlight: 'Now Available!', subtitle: 'Vastu-compliant G+1 & G+2 modern architectural elevations ready to customize.', image: '/assets/admin_3d_contemporary.jpg' }
  ]);
  const [announcements, setAnnouncements] = useState([
    { badge: 'New', badgeCls: 'bg-emerald-100 text-emerald-700', text: 'New 3D design templates added', date: '30 Nov 2026' },
    { badge: 'Update', badgeCls: 'bg-sky-100 text-sky-700', text: 'Calculator PDF price updated', date: '28 Nov 2026' },
    { badge: 'Info', badgeCls: 'bg-amber-100 text-amber-700', text: 'Pro Annual plan – 20% discount', date: '25 Nov 2026' }
  ]);

  // Section-specific tabs & filters
  const [dashChartTab, setDashChartTab] = useState<'Revenue' | 'PDF' | '3D Model' | 'Subscription'>('Revenue');
  const [userTab, setUserTab] = useState<'all' | 'subscribed' | 'non_subscribed'>('all');
  const [userSearch, setUserSearch] = useState('');
  const [subTab, setSubTab] = useState<'all' | 'active' | 'expiring' | 'expired'>('all');
  const [subChartTab, setSubChartTab] = useState<'Revenue' | 'Subscribers'>('Revenue');
  const [subSearch, setSubSearch] = useState('');
  const [payTab, setPayTab] = useState<'all' | 'Subscription' | 'Calculator PDF' | '3D Model' | 'Refund'>('all');
  const [payChartTab, setPayChartTab] = useState<'Revenue' | 'Transactions'>('Revenue');
  const [paySearch, setPaySearch] = useState('');
  const [modelTab, setModelTab] = useState<'all' | 'downloads' | 'payments' | 'settings'>('all');
  const [modelViewMode, setModelViewMode] = useState<'3d' | 'walkthrough' | '360'>('3d');
  const [modelSearch, setModelSearch] = useState('');
  const [pdfTab, setPdfTab] = useState<'all' | 'paid' | 'free'>('all');
  const [pdfChartTab, setPdfChartTab] = useState<'Downloads' | 'Revenue'>('Downloads');
  const [pdfSearch, setPdfSearch] = useState('');
  const [pdfPriceInput, setPdfPriceInput] = useState('299');
  const [pdfMakeFree, setPdfMakeFree] = useState(false);

  // 3D Generator Form State
  const [genForm, setGenForm] = useState({
    projectType: 'Residential',
    style: 'Modern',
    floors: 'G+1 (2 Floors)',
    plotSize: '30 × 40 ft',
    area: '2,400 sq.ft',
    orientation: 'East'
  });

  // Modals State
  const [viewingUser, setViewingUser] = useState<AdminUserItem | null>(null);
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<PlanItem | null>(null);
  const [pricingModalOpen, setPricingModalOpen] = useState(false);
  const [bannerModalOpen, setBannerModalOpen] = useState(false);
  const [bannerInput, setBannerInput] = useState({ title: '', highlight: '', subtitle: '' });
  const [announceModalOpen, setAnnounceModalOpen] = useState(false);
  const [announceInput, setAnnounceInput] = useState('');

  useEffect(() => {
    const s = searchParams.get('section') as AdminSectionKey | null;
    if (s && validSections.includes(s) && s !== activeSection) {
      setActiveSection(s);
    }
  }, [searchParams]);

  // Load backend records if server is running
  useEffect(() => {
    Promise.allSettled([api.getPartners(), api.getSubscriptionPlans()]).then(([pRes, plRes]) => {
      if (pRes.status === 'fulfilled' && pRes.value?.length) {
        setPartners(pRes.value);
      }
      if (plRes.status === 'fulfilled' && plRes.value?.length) {
        // Keep seeded rich subscriber counts if backend doesn't have them
        setPlans(prev => plRes.value.map((p: any, idx: number) => ({
          id: p.id || `PLAN-${idx + 1}`,
          name: p.name,
          amount: Number(p.amount) || Number(p.price) || 999,
          validity: p.validity || p.billingCycle || '1 Month',
          subscribers: p.subscribers ?? (idx === 0 ? 3692 : idx === 1 ? 1844 : 856),
          status: p.status === 'Disabled' ? 'Disabled' : 'Active'
        })));
      }
    });
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const navigateTo = (key: AdminSectionKey) => {
    setActiveSection(key);
    setSearchParams({ section: key });
    setMobileDrawerOpen(false);
    mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addAudit = (icon: string, text: string) => {
    const now = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) +
      ', ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    setAuditLogs(prev => [{ id: `AUD-${Date.now()}`, icon, text, actor: 'Admin', time: now }, ...prev]);
  };

  const exportCsv = (filename: string, rows: Record<string, any>[]) => {
    if (!rows.length) return;
    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(','),
      ...rows.map(r => headers.map(h => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(','))
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filename} (${rows.length} rows)`);
  };

  // Actions
  const handleToggleUserStatus = async (id: string, nextStatus: 'Active' | 'Blocked') => {
    setUsers(prev => prev.map(u => (u.id === id ? { ...u, status: nextStatus } : u)));
    const target = users.find(u => u.id === id);
    addAudit('user', `${nextStatus === 'Blocked' ? 'Blocked' : 'Activated'} user: ${target?.name || id}`);
    showToast(`User ${target?.name || id} is now ${nextStatus}`);
    try { await api.updateUserStatus(id, nextStatus === 'Blocked' ? 'Suspended' : 'Active'); } catch {}
  };

  const handleAddUser = async (data: { name: string; phone: string; email: string; plan: string }) => {
    const initials = data.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'US';
    const isSub = data.plan !== 'Free Member';
    const newItem: AdminUserItem = {
      id: `USR-${Date.now().toString().slice(-3)}`,
      name: data.name,
      initials,
      avatarBg: 'bg-teal-100 text-teal-700',
      phone: data.phone,
      email: data.email || `${data.name.toLowerCase().replace(/\s+/g, '.')}@buildmitra.com`,
      registeredAt: '01 Dec 2026',
      lastLogin: 'Just now',
      status: 'Active',
      subscriptionStatus: isSub ? 'Subscribed' : 'Non-Subscribed',
      plan: isSub ? data.plan : '—',
      amountPaid: data.plan === 'Pro Annual' ? 6000 : data.plan === 'Pro Monthly' ? 1000 : 499
    };
    setUsers(prev => [newItem, ...prev]);
    addAudit('user', `New user added: ${data.name}`);
    showToast(`Added user ${data.name}`);
    try { await api.createUser(data); } catch {}
  };

  const handleSavePlan = async (planData: { id?: string; name: string; amount: number; validity: string; status: 'Active' | 'Disabled' }) => {
    if (planData.id) {
      setPlans(prev => prev.map(p => (p.id === planData.id ? { ...p, ...planData } : p)));
      addAudit('plan', `Plan updated: ${planData.name} (Price: ₹${planData.amount.toLocaleString('en-IN')})`);
      showToast(`Updated plan "${planData.name}"`);
      try { await api.updateSubscriptionPlan(planData.id, planData); } catch {}
    } else {
      const created: PlanItem = {
        id: `PLAN-${Date.now().toString().slice(-3)}`,
        name: planData.name,
        amount: planData.amount,
        validity: planData.validity,
        subscribers: 0,
        status: planData.status
      };
      setPlans(prev => [...prev, created]);
      addAudit('plan', `Created new plan: ${planData.name} (₹${planData.amount})`);
      showToast(`Created new plan "${planData.name}"`);
      try { await api.createSubscriptionPlan(planData); } catch {}
    }
  };

  const handleSavePricing = async (next: PricingConfig) => {
    setPricingConfig(next);
    setPdfPriceInput(String(next.pdfFree ? 0 : next.pdfPrice));
    setPdfMakeFree(next.pdfFree);
    addAudit('price', `Updated pricing: PDF ${next.pdfFree ? 'Free' : `₹${next.pdfPrice}`}, 3D Download ${next.modelDownloadFree ? 'Free' : `₹${next.modelDownloadPrice}`}, Commission ${next.commissionValue}${next.commissionType === 'percentage' ? '%' : '₹'}`);
    showToast('Pricing & commission settings saved & logged to audit trail');
    try {
      await api.updatePricingSettings({
        pdfPrice: next.pdfPrice,
        pdfFree: next.pdfFree,
        modelGenPrice: next.modelGenPrice,
        modelGenFree: next.modelGenFree,
        modelDownloadPrice: next.modelDownloadPrice,
        modelDownloadFree: next.modelDownloadFree,
        commissionRate: next.commissionValue
      });
    } catch {}
  };

  const handleUpdatePdfPricing = async () => {
    const numeric = pdfMakeFree ? 0 : Math.max(0, Number(pdfPriceInput) || 0);
    setPricingConfig(prev => ({ ...prev, pdfPrice: numeric, pdfFree: pdfMakeFree }));
    addAudit('price', `Updated PDF download price to ${pdfMakeFree ? 'Free (₹0)' : `₹${numeric}`}`);
    showToast(`Calculator PDF price updated to ${pdfMakeFree ? 'Free' : `₹${numeric}`} (applies to new downloads only)`);
    try { await api.updatePricingSettings({ pdfPrice: numeric, pdfFree: pdfMakeFree }); } catch {}
  };

  const handleGenerate3DModel = async (e: React.FormEvent) => {
    e.preventDefault();
    const isComm = genForm.projectType === 'Commercial';
    const newModel = {
      id: `BM3D-${Date.now().toString().slice(-5)}`,
      name: `${genForm.floors.split(' ')[0]} ${genForm.style} ${isComm ? 'Office' : 'Villa'}`,
      user: 'Admin Studio',
      initials: 'AS',
      avatarBg: 'bg-teal-100 text-teal-700',
      projectType: genForm.projectType,
      style: genForm.style,
      floors: genForm.floors.split(' ')[0],
      plotSize: genForm.plotSize,
      area: genForm.area,
      orientation: genForm.orientation,
      amount: pricingConfig.modelGenFree ? 0 : pricingConfig.modelGenPrice,
      paymentId: `PAY_${Date.now().toString().slice(-6)}`,
      date: '01 Dec 2026',
      time: 'Just now',
      status: 'Downloaded',
      previewImage: isComm ? '/assets/admin_3d_office.jpg' : '/assets/admin_hero_villa.jpg'
    };
    setModels3D(prev => [newModel, ...prev]);
    setSelectedModel(newModel);
    addAudit('3d', `Generated 3D model: ${newModel.name} (${newModel.id})`);
    showToast(`3D Model "${newModel.name}" generated!`);
    try { await api.create3DModel(newModel); } catch {}
  };

  const handlePartnerAction = async (id: string, status: 'Approved' | 'Rejected') => {
    setPartners(prev => prev.map(p => (p.id === id ? { ...p, status } : p)));
    addAudit('partner', `Partner ${id} marked as ${status}`);
    showToast(`Partner ${id} ${status}`);
    try { await api.updatePartnerStatus(id, status); } catch {}
  };

  // Date scale factor so switching Today / Week / Month / Year visibly updates dashboard metrics
  const scale = dateRange === 'today' ? 0.04 : dateRange === 'week' ? 0.24 : dateRange === 'year' ? 11.2 : 1;
  const fmtCount = (base: number) => Math.max(1, Math.round(base * scale)).toLocaleString('en-IN');
  const fmtRupee = (base: number) => `₹ ${Math.round(base * scale).toLocaleString('en-IN')}`;

  // Reusable Date Filter Bar
  const DateFilterBar = () => (
    <div className="flex items-center gap-1.5 flex-wrap">
      {([
        { key: 'today', label: 'Today' },
        { key: 'week', label: 'This Week' },
        { key: 'month', label: 'This Month' },
        { key: 'year', label: 'This Year' }
      ] as const).map(item => (
        <button
          key={item.key}
          onClick={() => setDateRange(item.key)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
            dateRange === item.key
              ? 'bg-[#0E7C86] text-white border-[#0E7C86] shadow-xs'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>{item.label}</span>
        </button>
      ))}
      <button
        onClick={() => setShowCustomDateModal(true)}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
          dateRange === 'custom'
            ? 'bg-[#0E7C86] text-white border-[#0E7C86]'
            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
        }`}
      >
        <Calendar className="w-3.5 h-3.5" />
        <span>{dateRange === 'custom' ? `${customDates.from} → ${customDates.to}` : 'Custom Range'}</span>
        <ChevronDown className="w-3.5 h-3.5" />
      </button>
    </div>
  );

  // Filtered Lists
  const filteredUsers = users.filter(u => {
    const q = (userSearch || globalSearch).toLowerCase();
    const matchesTab =
      userTab === 'all' ||
      (userTab === 'subscribed' && u.subscriptionStatus === 'Subscribed') ||
      (userTab === 'non_subscribed' && u.subscriptionStatus === 'Non-Subscribed');
    const matchesQ = !q || u.name.toLowerCase().includes(q) || u.phone.includes(q) || u.email.toLowerCase().includes(q);
    return matchesTab && matchesQ;
  });

  const filteredSubs = users.filter(u => {
    const q = (subSearch || globalSearch).toLowerCase();
    const matchesTab =
      subTab === 'all' ||
      (subTab === 'active' && u.subscriptionStatus === 'Subscribed' && u.status === 'Active') ||
      (subTab === 'expiring' && u.plan === 'Basic Monthly') ||
      (subTab === 'expired' && u.subscriptionStatus === 'Non-Subscribed');
    const matchesQ = !q || u.name.toLowerCase().includes(q) || u.phone.includes(q);
    return matchesTab && matchesQ;
  });

  const filteredPayments = transactions.filter(t => {
    const q = (paySearch || globalSearch).toLowerCase();
    const matchesTab = payTab === 'all' || t.type === payTab;
    const matchesQ = !q || t.user.toLowerCase().includes(q) || t.id.toLowerCase().includes(q) || t.planItem.toLowerCase().includes(q);
    return matchesTab && matchesQ;
  });

  const filteredModels = models3D.filter(m => {
    const q = (modelSearch || globalSearch).toLowerCase();
    return !q || m.name.toLowerCase().includes(q) || m.user.toLowerCase().includes(q) || m.id.toLowerCase().includes(q);
  });

  const filteredPdfs = pdfDownloads.filter(p => {
    const q = (pdfSearch || globalSearch).toLowerCase();
    const matchesTab =
      pdfTab === 'all' ||
      (pdfTab === 'paid' && p.amount > 0) ||
      (pdfTab === 'free' && p.amount === 0);
    const matchesQ = !q || p.user.toLowerCase().includes(q) || p.calcType.toLowerCase().includes(q) || p.id.toLowerCase().includes(q);
    return matchesTab && matchesQ;
  });

  return (
    <div className="h-screen w-full bg-[#F1F5F9] text-slate-800 flex flex-col font-sans overflow-hidden">
      {/* Top Executive Teal Header */}
      <header className="h-14 shrink-0 bg-gradient-to-r from-[#083344] via-[#0B4358] to-[#0E5668] text-white px-4 sm:px-6 flex items-center justify-between gap-3 shadow-md z-40">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setMobileDrawerOpen(true)}
            className="md:hidden p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img src="/assets/logo.png" alt="BuildMitra" className="h-8 w-auto rounded bg-white/95 px-1.5 py-0.5 object-contain" />
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-white/30">|</span>
              <span className="text-sm font-bold tracking-tight text-teal-50">Admin Panel</span>
            </div>
          </Link>
        </div>

        {/* Center Search */}
        <div className="hidden sm:flex flex-1 max-w-xl mx-4 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search users, subscriptions, payments, models, reports..."
            className="w-full pl-10 pr-16 py-1.5 rounded-full bg-white text-slate-800 placeholder-slate-400 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
          <span className="hidden lg:inline-block absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
            Ctrl + K
          </span>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            onClick={() => showToast('All systems operational • Razorpay Live & AWS S3 connected')}
            className="relative p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-[#0B4358]" />
          </button>
          <button
            onClick={() => showToast('Need support? Contact devops@buildmitra.com')}
            className="hidden sm:flex p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            title="Help"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-full bg-white/10 border border-white/15">
            <div className="w-6 h-6 rounded-full bg-emerald-500 text-white font-bold text-xs flex items-center justify-center">
              A
            </div>
            <div className="hidden sm:block text-left leading-tight">
              <div className="text-[11px] font-bold">Admin</div>
              <div className="text-[9px] text-teal-200">Super Admin</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-teal-200" />
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-16 right-4 z-50 bg-[#093649] text-white px-4 py-2.5 rounded-xl shadow-xl border border-teal-500/40 text-xs font-bold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Desktop Left Sidebar — Strictly the 7 requested sections */}
        <aside className="hidden md:flex w-60 shrink-0 bg-gradient-to-b from-[#093649] to-[#052331] text-white flex-col justify-between h-full">
          <div className="p-3 space-y-1.5 overflow-y-auto">
            {SIDEBAR_ITEMS.map(item => {
              const Icon = item.icon;
              const isActive = activeSection === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => navigateTo(item.key)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                    isActive
                      ? 'bg-gradient-to-r from-[#72C82E] to-[#22C55E] text-white shadow-md shadow-emerald-950/40'
                      : 'text-teal-100/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-3.5 border-t border-white/10 text-[11px] text-teal-200/80 space-y-1.5">
            <div className="flex items-center justify-between">
              <span>AWS S3 Mumbai</span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">ONLINE</span>
            </div>
            <Link to="/" className="inline-flex items-center gap-1 text-teal-300 hover:text-white font-semibold">
              <span>Open Main Website</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </aside>

        {/* Mobile Slide-Out Drawer (All 7 Sections) */}
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setMobileDrawerOpen(false)} />
            <aside className="relative w-64 max-w-[80vw] bg-gradient-to-b from-[#093649] to-[#052331] text-white flex flex-col h-full shadow-2xl z-10">
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img src="/assets/logo.png" alt="BM" className="h-7 rounded bg-white px-1 py-0.5" />
                  <span className="font-bold text-sm">Admin Menu</span>
                </div>
                <button onClick={() => setMobileDrawerOpen(false)} className="p-1.5 rounded-lg bg-white/10">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
                {SIDEBAR_ITEMS.map(item => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.key;
                  return (
                    <button
                      key={item.key}
                      onClick={() => navigateTo(item.key)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                        isActive
                          ? 'bg-gradient-to-r from-[#72C82E] to-[#22C55E] text-white shadow-md'
                          : 'text-teal-100/80 hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              <div className="p-4 border-t border-white/10">
                <Link to="/" className="w-full py-2 px-3 rounded-xl bg-white/10 text-xs font-bold flex items-center justify-center gap-2">
                  <span>View Public Website</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </aside>
          </div>
        )}

        {/* Right Scrollable Main Area */}
        <main ref={mainRef} className="flex-1 overflow-y-auto p-3.5 sm:p-5 lg:p-6 pb-24 md:pb-8">
          {/* ================================================================= */}
          {/* 1. DASHBOARD (image copy 32.png) */}
          {/* ================================================================= */}
          {activeSection === 'dashboard' && (
            <div className="max-w-[1400px] mx-auto space-y-4">
              {/* Header + Date Filters */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
                    <LayoutGrid className="w-5 h-5" />
                  </div>
                  <div>
                    <h1 className="text-lg sm:text-xl font-black text-slate-900 leading-tight">Dashboard</h1>
                    <p className="text-xs text-slate-500">Overview of users, subscriptions, revenue, downloads, updates and platform activities.</p>
                  </div>
                </div>
                <DateFilterBar />
              </div>

              {/* 5 KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                <button onClick={() => navigateTo('users')} className="text-left bg-gradient-to-br from-sky-50 to-white p-3.5 rounded-2xl border border-sky-100 shadow-xs hover:shadow-md transition-all flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-slate-500 truncate">Total Users</div>
                    <div className="text-lg sm:text-xl font-black text-slate-900">{fmtCount(12486)}</div>
                    <div className="text-[10px] font-bold text-emerald-600">↑ +8.4%</div>
                  </div>
                </button>

                <button onClick={() => navigateTo('subscriptions')} className="text-left bg-gradient-to-br from-emerald-50 to-white p-3.5 rounded-2xl border border-emerald-100 shadow-xs hover:shadow-md transition-all flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                    <Crown className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-slate-500 truncate">Subscribed Users</div>
                    <div className="text-lg sm:text-xl font-black text-slate-900">{fmtCount(6392)}</div>
                    <div className="text-[10px] font-bold text-emerald-600">↑ +12.5%</div>
                  </div>
                </button>

                <button onClick={() => navigateTo('3d_models')} className="text-left bg-gradient-to-br from-amber-50 to-white p-3.5 rounded-2xl border border-amber-100 shadow-xs hover:shadow-md transition-all flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                    <Box className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-slate-500 truncate">3D Models</div>
                    <div className="text-lg sm:text-xl font-black text-slate-900">{fmtCount(4892)}</div>
                    <div className="text-[10px] font-bold text-emerald-600">↑ +14.7%</div>
                  </div>
                </button>

                <button onClick={() => navigateTo('calculator_pdfs')} className="text-left bg-gradient-to-br from-purple-50 to-white p-3.5 rounded-2xl border border-purple-100 shadow-xs hover:shadow-md transition-all flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-slate-500 truncate">PDF Downloads</div>
                    <div className="text-lg sm:text-xl font-black text-slate-900">{fmtCount(3721)}</div>
                    <div className="text-[10px] font-bold text-emerald-600">↑ +12.4%</div>
                  </div>
                </button>

                <button onClick={() => navigateTo('payments')} className="col-span-2 sm:col-span-1 text-left bg-gradient-to-br from-rose-50 to-white p-3.5 rounded-2xl border border-rose-100 shadow-xs hover:shadow-md transition-all flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-slate-500 truncate">Total Revenue</div>
                    <div className="text-lg sm:text-xl font-black text-slate-900">{fmtRupee(2048500)}</div>
                    <div className="text-[10px] font-bold text-emerald-600">↑ +18.9%</div>
                  </div>
                </button>
              </div>

              {/* Middle Row: Hero Banner + Quick Actions + Platform Health/Banner Updates */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Hero Banner */}
                <div className="lg:col-span-5 rounded-2xl overflow-hidden bg-gradient-to-r from-[#093649] via-[#0B4358] to-[#0E5668] text-white relative shadow-sm min-h-[210px] flex items-center">
                  <div className="p-5 sm:p-6 z-10 w-3/5 space-y-2.5">
                    <h2 className="text-xl sm:text-2xl font-black leading-tight">
                      {banners[heroSlide]?.title}<br />
                      <span className="text-[#8CE043]">{banners[heroSlide]?.highlight}</span>
                    </h2>
                    <p className="text-[11px] text-teal-100 leading-relaxed">{banners[heroSlide]?.subtitle}</p>
                    <button
                      onClick={() => navigateTo('3d_models')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow transition-all"
                    >
                      <span>Explore Features</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <img
                    src={banners[heroSlide]?.image || '/assets/admin_hero_villa.jpg'}
                    alt="Modern Villa"
                    className="absolute right-0 top-0 h-full w-1/2 object-cover opacity-95"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#093649] via-[#093649]/75 to-transparent pointer-events-none" />
                  <button
                    onClick={() => setHeroSlide((heroSlide + 1) % banners.length)}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white/80 text-slate-800 flex items-center justify-center z-20"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setHeroSlide((heroSlide + 1) % banners.length)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white/80 text-slate-800 flex items-center justify-center z-20"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
                    {banners.map((_, i) => (
                      <span key={i} className={`w-2 h-2 rounded-full ${i === heroSlide ? 'bg-white' : 'bg-white/40'}`} />
                    ))}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mb-3">
                    <Sparkles className="w-4 h-4 text-teal-600" />
                    <span>Quick Actions</span>
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5 flex-1">
                    <button onClick={() => setBannerModalOpen(true)} className="p-3 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-100 flex flex-col items-center justify-center gap-1.5 text-center transition-colors">
                      <ImageIcon className="w-5 h-5 text-sky-600" />
                      <span className="text-[11px] font-bold text-slate-700 leading-tight">Add / Update Banner</span>
                    </button>
                    <button onClick={() => navigateTo('subscriptions')} className="p-3 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-100 flex flex-col items-center justify-center gap-1.5 text-center transition-colors">
                      <Layers className="w-5 h-5 text-purple-600" />
                      <span className="text-[11px] font-bold text-slate-700 leading-tight">Manage Plans</span>
                    </button>
                    <button onClick={() => setPricingModalOpen(true)} className="p-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-100 flex flex-col items-center justify-center gap-1.5 text-center transition-colors">
                      <Tag className="w-5 h-5 text-amber-600" />
                      <span className="text-[11px] font-bold text-slate-700 leading-tight">Update Pricing</span>
                    </button>
                    <button onClick={() => setAnnounceModalOpen(true)} className="p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 flex flex-col items-center justify-center gap-1.5 text-center transition-colors">
                      <Megaphone className="w-5 h-5 text-emerald-600" />
                      <span className="text-[11px] font-bold text-slate-700 leading-tight">Platform Announcements</span>
                    </button>
                  </div>
                </div>

                {/* Platform Health & Banner Updates */}
                <div className="lg:col-span-4 space-y-3">
                  <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span className="text-xs font-bold text-slate-800">Platform Health</span>
                      </div>
                      <span className="text-[10px] font-semibold text-slate-400">All systems operational</span>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      {[
                        ['Website / App', 'Operational'],
                        ['Payment Gateway', 'Connected'],
                        ['3D Model Engine', 'Operational'],
                        ['PDF Generation', 'Operational']
                      ].map(([label, status]) => (
                        <div key={label} className="flex items-center justify-between">
                          <span className="text-slate-600 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> {label}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px]">{status}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <ImageIcon className="w-3.5 h-3.5 text-teal-600" /> Banner Updates
                      </span>
                      <button onClick={() => setBannerModalOpen(true)} className="px-2.5 py-1 rounded-lg bg-[#0E7C86] text-white text-[10px] font-bold">
                        + Add Banner
                      </button>
                    </div>
                    <div className="rounded-xl bg-gradient-to-r from-[#093649] to-[#0E5668] p-3 text-white flex items-center justify-between overflow-hidden relative">
                      <div>
                        <div className="text-xs font-bold text-[#8CE043]">New 3D Design Templates</div>
                        <div className="text-[10px] text-teal-100">Now Available!</div>
                      </div>
                      <img src="/assets/admin_hero_villa.jpg" alt="Template" className="w-20 h-12 rounded-lg object-cover border border-white/20" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Charts & Announcements Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Revenue Trend */}
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                  <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                    <h3 className="text-sm font-bold text-slate-800">Revenue Trend</h3>
                    <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-[11px] font-bold">
                      {(['Revenue', 'PDF', '3D Model', 'Subscription'] as const).map(tab => (
                        <button
                          key={tab}
                          onClick={() => setDashChartTab(tab)}
                          className={`px-2.5 py-1 rounded-md transition-all ${dashChartTab === tab ? 'bg-[#0E7C86] text-white' : 'text-slate-600'}`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>
                  </div>
                  <AreaLineChart
                    points={[
                      { label: '1 Nov', value: dashChartTab === 'PDF' ? 120000 : 140000 },
                      { label: '5 Nov', value: dashChartTab === 'PDF' ? 180000 : 310000 },
                      { label: '10 Nov', value: dashChartTab === 'PDF' ? 210000 : 420000 },
                      { label: '15 Nov', value: dashChartTab === 'PDF' ? 250000 : 380000 },
                      { label: '20 Nov', value: dashChartTab === 'PDF' ? 290000 : 590000 },
                      { label: '25 Nov', value: dashChartTab === 'PDF' ? 320000 : 680000 },
                      { label: '30 Nov', value: dashChartTab === 'PDF' ? 375000 : 890000 }
                    ]}
                    fillId="dashRevGrad"
                  />
                </div>

                {/* Revenue by Module */}
                <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                  <h3 className="text-sm font-bold text-slate-800 mb-4">Revenue by Module</h3>
                  <DonutChart
                    centerTop="₹ 20.48L"
                    centerBottom="Total"
                    slices={[
                      { label: 'Subscriptions', value: 1248000, displayValue: '₹ 12,48,000', percent: '60.9%', color: '#2563EB' },
                      { label: 'Calculator PDF', value: 276500, displayValue: '₹ 2,76,500', percent: '13.5%', color: '#65A30D' },
                      { label: '3D Models', value: 492000, displayValue: '₹ 4,92,000', percent: '24.0%', color: '#F59E0B' },
                      { label: 'Others', value: 32000, displayValue: '₹ 32,000', percent: '1.6%', color: '#7C3AED' }
                    ]}
                  />
                </div>

                {/* Announcements / Updates */}
                <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                      <Bell className="w-4 h-4 text-teal-600" /> Announcements
                    </h3>
                    <button onClick={() => setAnnounceModalOpen(true)} className="text-[11px] font-bold text-teal-700 hover:underline">View All</button>
                  </div>
                  <div className="space-y-2.5 text-xs">
                    {announcements.slice(0, 3).map((a, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${a.badgeCls}`}>{a.badge}</span>
                          <span className="font-semibold text-slate-700 truncate">{a.text}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 shrink-0">{a.date}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Row: Recent Transactions + Platform Activities + Recent Admin Activities */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Recent Transactions */}
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-slate-800">Recent Transactions</h3>
                    <button onClick={() => navigateTo('payments')} className="text-xs font-bold text-teal-700 hover:underline">View All</button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="text-slate-400 border-b border-slate-100">
                        <tr>
                          <th className="py-2 pr-2">#</th>
                          <th className="py-2 pr-2">User</th>
                          <th className="py-2 pr-2">Type</th>
                          <th className="py-2 pr-2">Amount</th>
                          <th className="py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {transactions.slice(0, 5).map((t, i) => (
                          <tr key={t.id}>
                            <td className="py-2.5 pr-2 text-slate-400 font-semibold">{i + 1}</td>
                            <td className="py-2.5 pr-2">
                              <div className="flex items-center gap-2">
                                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${t.avatarBg}`}>{t.initials}</span>
                                <span className="font-bold text-slate-800 whitespace-nowrap">{t.user}</span>
                              </div>
                            </td>
                            <td className="py-2.5 pr-2">
                              <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 font-semibold text-[10px] whitespace-nowrap">{t.type}</span>
                            </td>
                            <td className="py-2.5 pr-2 font-bold text-slate-900 whitespace-nowrap">₹ {t.amount.toLocaleString('en-IN')}</td>
                            <td className="py-2.5">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                t.status === 'Success' ? 'bg-emerald-100 text-emerald-700' : t.status === 'Failed' ? 'bg-rose-100 text-rose-700' : 'bg-sky-100 text-sky-700'
                              }`}>{t.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Platform Activities */}
                <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-slate-800">Platform Activities</h3>
                    <button onClick={() => navigateTo('users')} className="text-xs font-bold text-teal-700 hover:underline">View All</button>
                  </div>
                  <div className="space-y-3 text-xs">
                    {[
                      { label: 'New Registrations', count: '1,246', pct: '+9.8%', vals: [12, 18, 15, 22, 28, 34], color: '#16A34A' },
                      { label: 'Active Users (Logged In)', count: '10,248', pct: '+7.6%', vals: [40, 44, 42, 48, 52, 58], color: '#0EA5E9' },
                      { label: 'Plan Renewals', count: '1,874', pct: '+11.2%', vals: [8, 11, 14, 13, 19, 24], color: '#F59E0B' },
                      { label: 'PDF Downloads', count: '3,721', pct: '+12.4%', vals: [15, 19, 25, 23, 30, 38], color: '#8B5CF6' },
                      { label: '3D Model Generations', count: '4,892', pct: '+14.7%', vals: [20, 24, 29, 32, 36, 44], color: '#EC4899' }
                    ].map(row => (
                      <div key={row.label} className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-700 truncate flex-1">{row.label}</span>
                        <span className="font-black text-slate-900">{row.count}</span>
                        <MiniSparkline values={row.vals} color={row.color} width={64} height={22} />
                        <span className="text-[11px] font-bold text-emerald-600">{row.pct}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Admin Activities */}
                <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-slate-800">Recent Admin Activities</h3>
                    <button onClick={() => navigateTo('users')} className="text-xs font-bold text-teal-700 hover:underline">View All</button>
                  </div>
                  <div className="space-y-2.5 text-xs">
                    {auditLogs.slice(0, 3).map(log => (
                      <div key={log.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="font-semibold text-slate-800">{log.text}</div>
                        <div className="text-[10px] text-slate-400 mt-1">{log.time}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* 2. USERS MANAGEMENT (image copy 38.png + image copy 39.png + SOW) */}
          {/* ================================================================= */}
          {activeSection === 'users' && (
            <div className="max-w-[1400px] mx-auto space-y-4">
              {/* Header + Date Filter */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h1 className="text-lg sm:text-xl font-black text-slate-900">Users Management</h1>
                    <p className="text-xs text-slate-500">Manage users, subscriptions, payments, pricing settings and account activities.</p>
                  </div>
                </div>
                <DateFilterBar />
              </div>

              {/* 4 Summary Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-gradient-to-br from-sky-50 to-white p-4 rounded-2xl border border-sky-100 shadow-xs flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-sky-500 text-white flex items-center justify-center"><Users className="w-5 h-5" /></div>
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500">Total Users</div>
                      <div className="text-xl font-black text-slate-900">{fmtCount(12486)}</div>
                    </div>
                  </div>
                  <div className="text-right text-[10px] font-bold text-emerald-600">↑ +8.2%<div className="text-slate-400 font-normal">vs prev</div></div>
                </div>

                <div className="bg-gradient-to-br from-emerald-50 to-white p-4 rounded-2xl border border-emerald-100 shadow-xs flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center"><CheckCircle2 className="w-5 h-5" /></div>
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500">Active Users</div>
                      <div className="text-xl font-black text-slate-900">{fmtCount(10248)}</div>
                    </div>
                  </div>
                  <div className="text-right text-[10px] font-bold text-emerald-600">↑ +9.4%<div className="text-slate-400 font-normal">vs prev</div></div>
                </div>

                <div className="bg-gradient-to-br from-rose-50 to-white p-4 rounded-2xl border border-rose-100 shadow-xs flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center"><Crown className="w-5 h-5" /></div>
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500">Subscribed Users</div>
                      <div className="text-xl font-black text-slate-900">{fmtCount(6392)}</div>
                    </div>
                  </div>
                  <div className="text-right text-[10px] font-bold text-emerald-600">↑ +12.7%<div className="text-slate-400 font-normal">vs prev</div></div>
                </div>

                <div className="bg-gradient-to-br from-amber-50 to-white p-4 rounded-2xl border border-amber-100 shadow-xs flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center"><XCircle className="w-5 h-5" /></div>
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500">Non-Subscribed</div>
                      <div className="text-xl font-black text-slate-900">{fmtCount(6094)}</div>
                    </div>
                  </div>
                  <div className="text-right text-[10px] font-bold text-emerald-600">↑ +3.1%<div className="text-slate-400 font-normal">vs prev</div></div>
                </div>
              </div>

              {/* Users Tabs, Search, Export & Add User */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <button onClick={() => setUserTab('all')} className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${userTab === 'all' ? 'bg-[#0E7C86] text-white' : 'bg-slate-100 text-slate-600'}`}>
                      All Users ({users.length})
                    </button>
                    <button onClick={() => setUserTab('subscribed')} className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${userTab === 'subscribed' ? 'bg-[#0E7C86] text-white' : 'bg-slate-100 text-slate-600'}`}>
                      Subscribed ({users.filter(u => u.subscriptionStatus === 'Subscribed').length})
                    </button>
                    <button onClick={() => setUserTab('non_subscribed')} className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${userTab === 'non_subscribed' ? 'bg-[#0E7C86] text-white' : 'bg-slate-100 text-slate-600'}`}>
                      Non-Subscribed ({users.filter(u => u.subscriptionStatus === 'Non-Subscribed').length})
                    </button>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="relative flex-1 sm:flex-initial">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        value={userSearch}
                        onChange={e => setUserSearch(e.target.value)}
                        placeholder="Search name, phone, email..."
                        className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs w-full sm:w-56 focus:outline-none focus:border-teal-600"
                      />
                    </div>
                    <button onClick={() => exportCsv('buildmitra_users.csv', filteredUsers)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700">
                      <Download className="w-3.5 h-3.5 text-emerald-600" /> Export
                    </button>
                    <button onClick={() => setAddUserOpen(true)} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#5BB62D] hover:bg-[#4da124] text-white text-xs font-bold shadow-xs">
                      <Plus className="w-3.5 h-3.5" /> Add User
                    </button>
                  </div>
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 font-bold border-y border-slate-200">
                      <tr>
                        <th className="p-3">Name</th>
                        <th className="p-3">Phone</th>
                        <th className="p-3">Email</th>
                        <th className="p-3">Registration Date</th>
                        <th className="p-3">Last Login</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Subscription</th>
                        <th className="p-3">Plan</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredUsers.map(u => (
                        <tr key={u.id} className="hover:bg-slate-50/80">
                          <td className="p-3">
                            <div className="flex items-center gap-2.5">
                              <span className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0 ${u.avatarBg}`}>{u.initials}</span>
                              <span className="font-bold text-slate-800">{u.name}</span>
                            </div>
                          </td>
                          <td className="p-3 font-medium text-slate-600 whitespace-nowrap">{u.phone}</td>
                          <td className="p-3 text-slate-600">{u.email}</td>
                          <td className="p-3 text-slate-600 whitespace-nowrap">{u.registeredAt}</td>
                          <td className="p-3 text-slate-500 whitespace-nowrap">{u.lastLogin}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              u.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : u.status === 'Blocked' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'
                            }`}>{u.status}</span>
                          </td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              u.subscriptionStatus === 'Subscribed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-600 border border-rose-200'
                            }`}>{u.subscriptionStatus}</span>
                          </td>
                          <td className="p-3 font-bold text-slate-700">{u.plan}</td>
                          <td className="p-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button onClick={() => setViewingUser(u)} className="p-1.5 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100" title="View Full Profile">
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleToggleUserStatus(u.id, u.status === 'Active' ? 'Blocked' : 'Active')}
                                className={`px-2 py-1 rounded-lg text-[10px] font-bold ${
                                  u.status === 'Active' ? 'bg-rose-50 text-rose-600 hover:bg-rose-100' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                }`}
                              >
                                {u.status === 'Active' ? 'Block' : 'Activate'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile User Cards (image copy 39.png) */}
                <div className="md:hidden space-y-2.5">
                  {filteredUsers.map(u => (
                    <div key={u.id} onClick={() => setViewingUser(u)} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 flex items-center justify-between gap-3 cursor-pointer">
                      <div className="flex items-start gap-3 min-w-0">
                        <span className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${u.avatarBg}`}>{u.initials}</span>
                        <div className="min-w-0 space-y-0.5 text-[11px]">
                          <div className="font-bold text-slate-900 text-xs">{u.name}</div>
                          <div className="text-slate-600">{u.phone}</div>
                          <div className="text-slate-500 truncate">{u.email}</div>
                          <div className="text-slate-500 pt-1">Plan: <span className="font-bold text-teal-700">{u.plan}</span> • Joined: {u.registeredAt}</div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${u.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                          {u.status}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${u.subscriptionStatus === 'Subscribed' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                          {u.subscriptionStatus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4 Revenue Mini-Cards Row (image copy 38.png) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-600">Subscription Revenue</span>
                    <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">↑ +18.6%</span>
                  </div>
                  <div className="text-xl font-black text-slate-900">{fmtRupee(2476800)}</div>
                  <MiniSparkline values={[12, 16, 15, 22, 26, 35]} color="#16A34A" width={200} height={42} />
                </div>

                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                  <div className="text-xs font-bold text-slate-600">Revenue by Plan</div>
                  <div className="grid grid-cols-3 gap-2 items-end h-20 pt-2 text-center">
                    <div>
                      <div className="text-[10px] font-bold text-slate-700 mb-1">₹14.7L</div>
                      <div className="h-12 bg-sky-500 rounded-t-lg" />
                      <div className="text-[10px] text-slate-500 mt-1">Basic</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-slate-700 mb-1">₹7.8L</div>
                      <div className="h-8 bg-emerald-500 rounded-t-lg" />
                      <div className="text-[10px] text-slate-500 mt-1">Pro</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-slate-700 mb-1">₹2.1L</div>
                      <div className="h-4 bg-rose-500 rounded-t-lg" />
                      <div className="text-[10px] text-slate-500 mt-1">Ent.</div>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-600">Calculator PDF Revenue</span>
                    <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">↑ +11.9%</span>
                  </div>
                  <div className="text-xl font-black text-slate-900">{fmtRupee(342500)}</div>
                  <MiniSparkline values={[10, 14, 18, 21, 24, 29]} color="#F59E0B" width={200} height={42} />
                </div>

                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-600">3D Download Revenue</span>
                    <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">↑ +14.2%</span>
                  </div>
                  <div className="text-xl font-black text-slate-900">{fmtRupee(518300)}</div>
                  <MiniSparkline values={[14, 19, 18, 25, 31, 39]} color="#EF4444" width={200} height={42} />
                </div>
              </div>

              {/* Bottom Row: Recent Transactions + Pricing & Settings + Audit Log (SOW) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-slate-800">Recent Transactions (Payments)</h3>
                    <button onClick={() => navigateTo('payments')} className="text-xs font-bold text-teal-700 hover:underline">View All →</button>
                  </div>
                  <div className="space-y-2 text-xs">
                    {transactions.slice(0, 5).map(t => (
                      <div key={t.id} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${t.avatarBg}`}>{t.initials}</span>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-800 truncate">{t.user}</div>
                            <div className="text-[10px] text-slate-500">{t.planItem} • {t.id}</div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-bold text-slate-900">₹ {t.amount.toLocaleString('en-IN')}</div>
                          <span className={`text-[10px] font-bold ${t.status === 'Success' ? 'text-emerald-600' : 'text-rose-600'}`}>{t.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pricing & Settings */}
                <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-800">Pricing & Settings</h3>
                    <button onClick={() => setPricingModalOpen(true)} className="text-xs font-bold text-teal-700 hover:underline">Edit All</button>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <button onClick={() => navigateTo('subscriptions')} className="p-3 rounded-xl bg-sky-50 border border-sky-100 text-left hover:bg-sky-100 transition-colors">
                      <div className="font-bold text-slate-800">Plan Management →</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">Create & manage plans</div>
                    </button>
                    <button onClick={() => setPricingModalOpen(true)} className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-left hover:bg-emerald-100 transition-colors">
                      <div className="font-bold text-slate-800">Commission Setting →</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{pricingConfig.commissionValue}{pricingConfig.commissionType === 'percentage' ? '%' : '₹'} active</div>
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <button onClick={() => setPricingModalOpen(true)} className="p-2.5 rounded-xl bg-amber-50 border border-amber-100 text-center">
                      <div className="text-[10px] text-slate-500 font-semibold">Quotation PDF</div>
                      <div className="font-black text-slate-900 mt-1">{pricingConfig.pdfFree ? 'FREE' : `₹ ${pricingConfig.pdfPrice}`}</div>
                    </button>
                    <button onClick={() => setPricingModalOpen(true)} className="p-2.5 rounded-xl bg-rose-50 border border-rose-100 text-center">
                      <div className="text-[10px] text-slate-500 font-semibold">3D Generation</div>
                      <div className="font-black text-slate-900 mt-1">{pricingConfig.modelGenFree ? 'FREE' : `₹ ${pricingConfig.modelGenPrice}`}</div>
                    </button>
                    <button onClick={() => setPricingModalOpen(true)} className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-100 text-center">
                      <div className="text-[10px] text-slate-500 font-semibold">3D Download</div>
                      <div className="font-black text-slate-900 mt-1">{pricingConfig.modelDownloadFree ? 'FREE' : `₹ ${pricingConfig.modelDownloadPrice}`}</div>
                    </button>
                  </div>
                </div>

                {/* Audit Log */}
                <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                  <h3 className="text-sm font-bold text-slate-800 mb-3">Audit Log (Recent Changes)</h3>
                  <div className="space-y-2.5 text-xs">
                    {auditLogs.slice(0, 4).map(a => (
                      <div key={a.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="font-semibold text-slate-800">{a.text}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">by {a.actor} • {a.time}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* 3. SUBSCRIPTIONS (image copy 37.png) */}
          {/* ================================================================= */}
          {activeSection === 'subscriptions' && (
            <div className="max-w-[1400px] mx-auto space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
                    <Crown className="w-5 h-5" />
                  </div>
                  <div>
                    <h1 className="text-lg sm:text-xl font-black text-slate-900">Subscriptions</h1>
                    <p className="text-xs text-slate-500">Manage subscription plans, subscribers, revenue and related settings.</p>
                  </div>
                </div>
                <DateFilterBar />
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { label: 'Total Users', val: fmtCount(12486), pct: '+8.4% vs last month', cls: 'from-sky-50 to-white border-sky-100', icon: Users, icls: 'bg-sky-100 text-sky-600' },
                  { label: 'Subscribed Users', val: fmtCount(6392), pct: '+12.5%', cls: 'from-emerald-50 to-white border-emerald-100', icon: Crown, icls: 'bg-emerald-100 text-emerald-600' },
                  { label: 'Non-Subscribed Users', val: fmtCount(6094), pct: '+3.1%', cls: 'from-amber-50 to-white border-amber-100', icon: XCircle, icls: 'bg-amber-100 text-amber-600' },
                  { label: 'Subscription Revenue', val: fmtRupee(1248000), pct: '+18.2%', cls: 'from-purple-50 to-white border-purple-100', icon: CreditCard, icls: 'bg-purple-100 text-purple-600' }
                ].map(c => {
                  const Icon = c.icon;
                  return (
                    <div key={c.label} className={`bg-gradient-to-br ${c.cls} p-4 rounded-2xl border shadow-xs flex items-center gap-3`}>
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${c.icls}`}><Icon className="w-5 h-5" /></div>
                      <div>
                        <div className="text-[11px] font-semibold text-slate-500">{c.label}</div>
                        <div className="text-xl font-black text-slate-900">{c.val}</div>
                        <div className="text-[10px] font-bold text-emerald-600">↑ {c.pct}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Middle Row: Trend + Plans (Packages) + Revenue by Plan Donut */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-slate-800">Subscription Revenue Trend</h3>
                    <div className="flex bg-slate-100 p-0.5 rounded-lg text-[10px] font-bold">
                      {(['Revenue', 'Subscribers'] as const).map(t => (
                        <button key={t} onClick={() => setSubChartTab(t)} className={`px-2 py-1 rounded-md ${subChartTab === t ? 'bg-[#0E7C86] text-white' : 'text-slate-600'}`}>{t}</button>
                      ))}
                    </div>
                  </div>
                  <AreaLineChart
                    points={[
                      { label: '1 Nov', value: 75000 },
                      { label: '5 Nov', value: 120000 },
                      { label: '10 Nov', value: 165000 },
                      { label: '15 Nov', value: 210000 },
                      { label: '20 Nov', value: 295000 },
                      { label: '25 Nov', value: 330000 },
                      { label: '30 Nov', value: 425000 }
                    ]}
                    fillId="subTrendGrad"
                  />
                </div>

                {/* Plans (Packages) */}
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-teal-600" /> Plans (Packages)
                    </h3>
                    <button
                      onClick={() => { setEditingPlan(null); setPlanModalOpen(true); }}
                      className="px-3 py-1.5 rounded-lg bg-[#0E7C86] hover:bg-[#0b636b] text-white text-xs font-bold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Plan
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 border-y border-slate-200">
                        <tr>
                          <th className="p-2.5">Plan Name</th>
                          <th className="p-2.5">Amount</th>
                          <th className="p-2.5">Validity</th>
                          <th className="p-2.5">Subscribers</th>
                          <th className="p-2.5">Status</th>
                          <th className="p-2.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {plans.map(p => (
                          <tr key={p.id}>
                            <td className="p-2.5 font-bold text-slate-800">{p.name}</td>
                            <td className="p-2.5 font-bold text-slate-900">₹ {p.amount.toLocaleString('en-IN')}</td>
                            <td className="p-2.5 text-slate-600">{p.validity}</td>
                            <td className="p-2.5 font-semibold text-slate-700">{p.subscribers.toLocaleString('en-IN')}</td>
                            <td className="p-2.5">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                {p.status}
                              </span>
                            </td>
                            <td className="p-2.5 text-right">
                              <button onClick={() => { setEditingPlan(p); setPlanModalOpen(true); }} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600">
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Revenue by Plan Donut */}
                <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                  <h3 className="text-sm font-bold text-slate-800 mb-3">Revenue by Plan</h3>
                  <DonutChart
                    centerTop="₹ 12.48L"
                    centerBottom="Total"
                    size={112}
                    slices={[
                      { label: 'Pro Annual', value: 720000, displayValue: '₹ 7.2L', percent: '57.7%', color: '#2563EB' },
                      { label: 'Pro Monthly', value: 300000, displayValue: '₹ 3.0L', percent: '24.0%', color: '#65A30D' },
                      { label: 'Basic Monthly', value: 228000, displayValue: '₹ 2.28L', percent: '18.3%', color: '#F59E0B' }
                    ]}
                  />
                </div>
              </div>

              {/* Subscribers List + Settings Sidebar */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-9 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      {([
                        { k: 'all', label: 'All Subscribers (6,392)' },
                        { k: 'active', label: 'Active (6,148)' },
                        { k: 'expiring', label: 'Expiring Soon (172)' },
                        { k: 'expired', label: 'Expired (244)' }
                      ] as const).map(t => (
                        <button key={t.k} onClick={() => setSubTab(t.k)} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${subTab === t.k ? 'bg-[#0E7C86] text-white' : 'bg-slate-100 text-slate-600'}`}>
                          {t.label}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <input value={subSearch} onChange={e => setSubSearch(e.target.value)} placeholder="Search subscriber..." className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs" />
                      <button onClick={() => exportCsv('subscribers.csv', filteredSubs)} className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold flex items-center gap-1">
                        <Download className="w-3.5 h-3.5 text-emerald-600" /> Export
                      </button>
                    </div>
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 border-y border-slate-200">
                        <tr>
                          <th className="p-2.5">User</th>
                          <th className="p-2.5">Phone</th>
                          <th className="p-2.5">Plan</th>
                          <th className="p-2.5">Start Date</th>
                          <th className="p-2.5">Expiry Date</th>
                          <th className="p-2.5">Amount</th>
                          <th className="p-2.5">Renewal</th>
                          <th className="p-2.5">Status</th>
                          <th className="p-2.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredSubs.map(u => (
                          <tr key={u.id}>
                            <td className="p-2.5 font-bold text-slate-800">{u.name}</td>
                            <td className="p-2.5 text-slate-600">{u.phone}</td>
                            <td className="p-2.5"><span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 font-bold text-[10px]">{u.plan}</span></td>
                            <td className="p-2.5 text-slate-600">{u.planStart || u.registeredAt}</td>
                            <td className="p-2.5 text-slate-600">{u.planExpiry || '—'}</td>
                            <td className="p-2.5 font-bold text-slate-900">{u.amountPaid ? `₹ ${u.amountPaid.toLocaleString('en-IN')}` : '—'}</td>
                            <td className="p-2.5 text-slate-600">{u.renewal || 'Manual'}</td>
                            <td className="p-2.5"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${u.subscriptionStatus === 'Subscribed' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{u.subscriptionStatus === 'Subscribed' ? 'Active' : 'Expired'}</span></td>
                            <td className="p-2.5 text-right"><button onClick={() => setViewingUser(u)} className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200"><Eye className="w-3.5 h-3.5" /></button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Cards */}
                  <div className="md:hidden space-y-2">
                    {filteredSubs.map(u => (
                      <div key={u.id} onClick={() => setViewingUser(u)} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-bold text-slate-900">{u.name}</div>
                          <div className="text-[11px] text-slate-500">{u.plan} • Exp: {u.planExpiry || '—'}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-slate-900">{u.amountPaid ? `₹ ${u.amountPaid}` : 'Free'}</div>
                          <span className="text-[10px] font-bold text-emerald-600">{u.renewal || 'Manual'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Settings & Pricing */}
                <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2.5">
                  <h3 className="text-sm font-bold text-slate-800 mb-2">Settings & Pricing</h3>
                  <button onClick={() => { setEditingPlan(null); setPlanModalOpen(true); }} className="w-full p-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-left flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-800">Manage Plans</div>
                      <div className="text-[10px] text-slate-500">Create, edit, enable or disable</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                  <button onClick={() => setPricingModalOpen(true)} className="w-full p-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-left flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-800">Commission</div>
                      <div className="text-[10px] text-slate-500">{pricingConfig.commissionValue}{pricingConfig.commissionType === 'percentage' ? '%' : '₹'} per referral</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                  <button onClick={() => setPricingModalOpen(true)} className="w-full p-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-left flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-800">Subscription Settings</div>
                      <div className="text-[10px] text-slate-500">General configurations</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* 4. PAYMENTS (image copy 35.png) */}
          {/* ================================================================= */}
          {activeSection === 'payments' && (
            <div className="max-w-[1400px] mx-auto space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <h1 className="text-lg sm:text-xl font-black text-slate-900">Payments</h1>
                    <p className="text-xs text-slate-500">Track all payment transactions, revenue, refunds and payment methods.</p>
                  </div>
                </div>
                <DateFilterBar />
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-gradient-to-br from-sky-50 to-white p-4 rounded-2xl border border-sky-100 shadow-xs">
                  <div className="text-[11px] font-semibold text-slate-500">Total Revenue</div>
                  <div className="text-xl font-black text-slate-900 mt-1">{fmtRupee(2048500)}</div>
                  <div className="text-[10px] font-bold text-emerald-600 mt-0.5">↑ +18.9% vs last month</div>
                </div>
                <div className="bg-gradient-to-br from-emerald-50 to-white p-4 rounded-2xl border border-emerald-100 shadow-xs">
                  <div className="text-[11px] font-semibold text-slate-500">Successful Payments</div>
                  <div className="text-xl font-black text-slate-900 mt-1">{fmtCount(4721)}</div>
                  <div className="text-[10px] font-bold text-emerald-600 mt-0.5">↑ +16.8%</div>
                </div>
                <div className="bg-gradient-to-br from-rose-50 to-white p-4 rounded-2xl border border-rose-100 shadow-xs">
                  <div className="text-[11px] font-semibold text-slate-500">Failed Payments</div>
                  <div className="text-xl font-black text-slate-900 mt-1">{fmtCount(108)}</div>
                  <div className="text-[10px] font-bold text-rose-600 mt-0.5">↑ +2.8%</div>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-white p-4 rounded-2xl border border-purple-100 shadow-xs">
                  <div className="text-[11px] font-semibold text-slate-500">Refunds</div>
                  <div className="text-xl font-black text-slate-900 mt-1">{fmtCount(63)}</div>
                  <div className="text-[10px] font-bold text-emerald-600 mt-0.5">↓ -12.5%</div>
                </div>
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-slate-800">Revenue Trend</h3>
                    <div className="flex bg-slate-100 p-0.5 rounded-lg text-[10px] font-bold">
                      {(['Revenue', 'Transactions'] as const).map(t => (
                        <button key={t} onClick={() => setPayChartTab(t)} className={`px-2.5 py-1 rounded-md ${payChartTab === t ? 'bg-[#0E7C86] text-white' : 'text-slate-600'}`}>{t}</button>
                      ))}
                    </div>
                  </div>
                  <AreaLineChart
                    points={[
                      { label: '1 Nov', value: 130000 },
                      { label: '5 Nov', value: 290000 },
                      { label: '10 Nov', value: 410000 },
                      { label: '15 Nov', value: 390000 },
                      { label: '20 Nov', value: 580000 },
                      { label: '25 Nov', value: 670000 },
                      { label: '30 Nov', value: 870000 }
                    ]}
                    fillId="payTrendGrad"
                  />
                </div>

                <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                  <h3 className="text-sm font-bold text-slate-800 mb-3">Payment Methods</h3>
                  <DonutChart
                    centerTop="₹ 20.48L"
                    centerBottom="Total"
                    slices={[
                      { label: 'UPI', value: 56.8, displayValue: '', percent: '56.8%', color: '#2563EB' },
                      { label: 'Card', value: 24.5, displayValue: '', percent: '24.5%', color: '#65A30D' },
                      { label: 'Net Banking', value: 11.2, displayValue: '', percent: '11.2%', color: '#F59E0B' },
                      { label: 'Wallet', value: 7.5, displayValue: '', percent: '7.5%', color: '#7C3AED' }
                    ]}
                  />
                </div>

                <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between">
                  <h3 className="text-sm font-bold text-slate-800 mb-3">Revenue Breakdown</h3>
                  <div className="space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-semibold">Subscriptions</span>
                      <span className="font-bold text-slate-900">₹ 12,48,000 <span className="text-[10px] text-sky-600 bg-sky-50 px-1.5 py-0.5 rounded">60.9%</span></span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-semibold">Calculator PDF</span>
                      <span className="font-bold text-slate-900">₹ 2,76,500 <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">13.5%</span></span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-semibold">3D Model Downloads</span>
                      <span className="font-bold text-slate-900">₹ 4,92,000 <span className="text-[10px] text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">24.0%</span></span>
                    </div>
                  </div>
                  <div className="mt-4 p-3 rounded-xl bg-[#0E7C86] text-white flex items-center justify-between">
                    <span className="text-xs font-bold">Total Revenue</span>
                    <span className="text-sm font-black">{fmtRupee(2048500)}</span>
                  </div>
                </div>
              </div>

              {/* Payments Table */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    {([
                      { k: 'all', label: 'All Payments (4,892)' },
                      { k: 'Subscription', label: 'Subscriptions (3,692)' },
                      { k: 'Calculator PDF', label: 'Calculator PDF (721)' },
                      { k: '3D Model', label: '3D Models (479)' },
                      { k: 'Refund', label: 'Refunds (63)' }
                    ] as const).map(t => (
                      <button key={t.k} onClick={() => setPayTab(t.k)} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${payTab === t.k ? 'bg-[#0E7C86] text-white' : 'bg-slate-100 text-slate-600'}`}>
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <input value={paySearch} onChange={e => setPaySearch(e.target.value)} placeholder="Search user, payment ID..." className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs" />
                    <button onClick={() => exportCsv('payments.csv', filteredPayments)} className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold flex items-center gap-1">
                      <Download className="w-3.5 h-3.5 text-emerald-600" /> Export
                    </button>
                  </div>
                </div>

                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 border-y border-slate-200">
                      <tr>
                        <th className="p-2.5">User</th>
                        <th className="p-2.5">Payment Type</th>
                        <th className="p-2.5">Plan / Item</th>
                        <th className="p-2.5">Amount</th>
                        <th className="p-2.5">Payment ID</th>
                        <th className="p-2.5">Method</th>
                        <th className="p-2.5">Date & Time</th>
                        <th className="p-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredPayments.map(p => (
                        <tr key={p.id}>
                          <td className="p-2.5 font-bold text-slate-800">{p.user}</td>
                          <td className="p-2.5"><span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 font-bold text-[10px]">{p.type}</span></td>
                          <td className="p-2.5 text-slate-700">{p.planItem}</td>
                          <td className="p-2.5 font-bold text-slate-900">₹ {p.amount.toLocaleString('en-IN')}</td>
                          <td className="p-2.5 font-mono text-slate-600">{p.id}</td>
                          <td className="p-2.5 text-slate-700 font-semibold">{p.method}</td>
                          <td className="p-2.5 text-slate-500">{p.date}</td>
                          <td className="p-2.5">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              p.status === 'Success' ? 'bg-emerald-100 text-emerald-700' : p.status === 'Failed' ? 'bg-rose-100 text-rose-700' : 'bg-sky-100 text-sky-700'
                            }`}>{p.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden space-y-2">
                  {filteredPayments.map(p => (
                    <div key={p.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-bold text-slate-900">{p.user}</div>
                        <div className="text-[11px] text-slate-500">{p.planItem} • {p.method} • {p.id}</div>
                        <div className="text-[10px] text-slate-400">{p.date}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-slate-900">₹ {p.amount.toLocaleString('en-IN')}</div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.status === 'Success' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{p.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* 5. 3D MODELS (image copy 36.png) */}
          {/* ================================================================= */}
          {activeSection === '3d_models' && (
            <div className="max-w-[1400px] mx-auto space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
                    <Box className="w-5 h-5" />
                  </div>
                  <div>
                    <h1 className="text-lg sm:text-xl font-black text-slate-900">3D Model Management</h1>
                    <p className="text-xs text-slate-500">Manage 3D model generations, downloads, payments and pricing.</p>
                  </div>
                </div>
                <DateFilterBar />
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { label: 'Total 3D Models', val: fmtCount(4892), pct: '+14.7%', cls: 'from-sky-50 to-white border-sky-100' },
                  { label: 'Total Downloads', val: fmtCount(3721), pct: '+12.4%', cls: 'from-emerald-50 to-white border-emerald-100' },
                  { label: '3D Model Revenue', val: fmtRupee(492000), pct: '+18.2%', cls: 'from-amber-50 to-white border-amber-100' },
                  { label: 'Unique Users', val: fmtCount(2146), pct: '+9.5%', cls: 'from-purple-50 to-white border-purple-100' }
                ].map(c => (
                  <div key={c.label} className={`bg-gradient-to-br ${c.cls} p-4 rounded-2xl border shadow-xs`}>
                    <div className="text-[11px] font-semibold text-slate-500">{c.label}</div>
                    <div className="text-xl font-black text-slate-900 mt-1">{c.val}</div>
                    <div className="text-[10px] font-bold text-emerald-600 mt-0.5">↑ {c.pct}</div>
                  </div>
                ))}
              </div>

              {/* 3D Studio Row: Generator Form + Interactive Preview + Details */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Generate 3D Model Form */}
                <form onSubmit={handleGenerate3DModel} className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3 text-xs">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-teal-600" /> Generate 3D Model
                  </h3>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Project Type</label>
                    <select value={genForm.projectType} onChange={e => setGenForm({ ...genForm, projectType: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold">
                      <option>Residential</option>
                      <option>Commercial</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Design Style</label>
                    <select value={genForm.style} onChange={e => setGenForm({ ...genForm, style: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold">
                      <option>Modern</option>
                      <option>Contemporary</option>
                      <option>Glass Facade</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">Floors</label>
                      <select value={genForm.floors} onChange={e => setGenForm({ ...genForm, floors: e.target.value })} className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white font-semibold">
                        <option>G+1 (2 Floors)</option>
                        <option>G+2 (3 Floors)</option>
                        <option>G+4 (5 Floors)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">Plot Size</label>
                      <select value={genForm.plotSize} onChange={e => setGenForm({ ...genForm, plotSize: e.target.value })} className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white font-semibold">
                        <option>30 × 40 ft</option>
                        <option>40 × 60 ft</option>
                        <option>60 × 80 ft</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">Built-up Area</label>
                      <input value={genForm.area} onChange={e => setGenForm({ ...genForm, area: e.target.value })} className="w-full px-2.5 py-2 rounded-xl border border-slate-200 font-semibold" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">Orientation</label>
                      <select value={genForm.orientation} onChange={e => setGenForm({ ...genForm, orientation: e.target.value })} className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white font-semibold">
                        <option>East</option>
                        <option>North</option>
                        <option>West</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="w-full py-2.5 rounded-xl bg-[#0E7C86] hover:bg-[#0b636b] text-white font-bold flex items-center justify-center gap-1.5 shadow-sm">
                    <Sparkles className="w-4 h-4" /> Generate 3D Model
                  </button>
                </form>

                {/* 3D Preview Stage */}
                <div className="lg:col-span-6 bg-slate-900 rounded-2xl overflow-hidden relative min-h-[260px] shadow-sm border border-slate-200">
                  <img src={selectedModel.previewImage} alt={selectedModel.name} className="w-full h-full object-cover min-h-[260px] max-h-[340px]" />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-slate-900/75 backdrop-blur-md p-1 rounded-xl text-white text-[11px] font-bold">
                    <button onClick={() => setModelViewMode('3d')} className={`px-2.5 py-1 rounded-lg ${modelViewMode === '3d' ? 'bg-[#0E7C86]' : 'hover:bg-white/10'}`}>3D View</button>
                    <button onClick={() => setModelViewMode('walkthrough')} className={`px-2.5 py-1 rounded-lg ${modelViewMode === 'walkthrough' ? 'bg-[#0E7C86]' : 'hover:bg-white/10'}`}>Walkthrough</button>
                    <button onClick={() => setModelViewMode('360')} className={`px-2.5 py-1 rounded-lg ${modelViewMode === '360' ? 'bg-[#0E7C86]' : 'hover:bg-white/10'}`}>360°</button>
                  </div>
                  <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-xs text-white px-3 py-1.5 rounded-xl text-xs font-bold">
                    {selectedModel.name} • {modelViewMode.toUpperCase()}
                  </div>
                </div>

                {/* Model Details */}
                <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between text-xs">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-teal-600" /> Model Details
                    </h3>
                    <div className="space-y-2.5">
                      <div className="flex justify-between"><span className="text-slate-500">Model Name</span><span className="font-bold text-slate-900">{selectedModel.name}</span></div>
                      <div className="flex justify-between"><span className="text-slate-500">Model ID</span><span className="font-mono font-bold text-slate-700">{selectedModel.id}</span></div>
                      <div className="flex justify-between"><span className="text-slate-500">Created By</span><span className="font-bold text-slate-800">{selectedModel.user}</span></div>
                      <div className="flex justify-between"><span className="text-slate-500">Created On</span><span className="text-slate-700">{selectedModel.date}, {selectedModel.time}</span></div>
                      <div className="flex justify-between items-center"><span className="text-slate-500">Status</span><span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[10px]">Completed</span></div>
                      <div className="flex justify-between"><span className="text-slate-500">Price</span><span className="font-black text-slate-900">₹ {selectedModel.amount.toLocaleString('en-IN')}</span></div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-4">
                    <button onClick={() => showToast(`Downloading ${selectedModel.id}.glb...`)} className="py-2 rounded-xl bg-[#0E7C86] hover:bg-[#0b636b] text-white font-bold flex items-center justify-center gap-1">
                      <Download className="w-3.5 h-3.5" /> Download 3D
                    </button>
                    <button onClick={() => showToast(`Share link copied for ${selectedModel.id}`)} className="py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold flex items-center justify-center gap-1">
                      <Share2 className="w-3.5 h-3.5" /> Share
                    </button>
                  </div>
                </div>
              </div>

              {/* 3D Models Table & Settings */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    {([
                      { k: 'all', label: `All Models (${models3D.length})` },
                      { k: 'downloads', label: 'Downloads (3,721)' },
                      { k: 'payments', label: 'Payments' },
                      { k: 'settings', label: 'Pricing Settings' }
                    ] as const).map(t => (
                      <button key={t.k} onClick={() => setModelTab(t.k)} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${modelTab === t.k ? 'bg-[#0E7C86] text-white' : 'bg-slate-100 text-slate-600'}`}>
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <input value={modelSearch} onChange={e => setModelSearch(e.target.value)} placeholder="Search model or user..." className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs" />
                    <button onClick={() => exportCsv('3d_models.csv', filteredModels)} className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold flex items-center gap-1">
                      <Download className="w-3.5 h-3.5 text-emerald-600" /> Export
                    </button>
                  </div>
                </div>

                {modelTab === 'settings' ? (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-bold text-slate-800 text-sm">3D Model Generation & Download Pricing</div>
                      <p className="text-slate-500 mt-0.5">
                        Generation Price: <strong>{pricingConfig.modelGenFree ? 'Free' : `₹ ${pricingConfig.modelGenPrice}`}</strong> • Download Price: <strong>{pricingConfig.modelDownloadFree ? 'Free' : `₹ ${pricingConfig.modelDownloadPrice}`}</strong>
                      </p>
                    </div>
                    <button onClick={() => setPricingModalOpen(true)} className="px-4 py-2 rounded-xl bg-[#0E7C86] text-white font-bold">
                      Configure 3D Pricing
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-500 border-y border-slate-200">
                          <tr>
                            <th className="p-2.5">Preview</th>
                            <th className="p-2.5">Model Name</th>
                            <th className="p-2.5">User</th>
                            <th className="p-2.5">Project Type</th>
                            <th className="p-2.5">Floors</th>
                            <th className="p-2.5">Area</th>
                            <th className="p-2.5">Amount</th>
                            <th className="p-2.5">Payment ID</th>
                            <th className="p-2.5">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredModels.map(m => (
                            <tr key={m.id} onClick={() => setSelectedModel(m)} className="hover:bg-slate-50 cursor-pointer">
                              <td className="p-2.5"><img src={m.previewImage} alt={m.name} className="w-16 h-10 rounded-lg object-cover border border-slate-200" /></td>
                              <td className="p-2.5 font-bold text-slate-800">{m.name}</td>
                              <td className="p-2.5 text-slate-700">{m.user}</td>
                              <td className="p-2.5 text-slate-600">{m.projectType}</td>
                              <td className="p-2.5 font-semibold text-slate-700">{m.floors}</td>
                              <td className="p-2.5 text-slate-600">{m.area}</td>
                              <td className="p-2.5 font-bold text-slate-900">₹ {m.amount.toLocaleString('en-IN')}</td>
                              <td className="p-2.5 font-mono text-slate-500">{m.paymentId}</td>
                              <td className="p-2.5"><span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[10px]">{m.status}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="md:hidden space-y-2">
                      {filteredModels.map(m => (
                        <div key={m.id} onClick={() => setSelectedModel(m)} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-3">
                          <img src={m.previewImage} alt={m.name} className="w-16 h-12 rounded-lg object-cover shrink-0" />
                          <div className="flex-1 min-w-0 text-xs">
                            <div className="font-bold text-slate-900 truncate">{m.name}</div>
                            <div className="text-[11px] text-slate-500">{m.user} • {m.floors} • {m.area}</div>
                          </div>
                          <div className="text-right text-xs">
                            <div className="font-bold text-slate-900">₹ {m.amount}</div>
                            <span className="text-[10px] font-bold text-emerald-600">{m.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* 6. CALCULATOR PDFs (image copy 34.png) */}
          {/* ================================================================= */}
          {activeSection === 'calculator_pdfs' && (
            <div className="max-w-[1400px] mx-auto space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h1 className="text-lg sm:text-xl font-black text-slate-900">Calculator PDF Payments</h1>
                    <p className="text-xs text-slate-500">Manage calculator quotation PDF downloads, payments and pricing.</p>
                  </div>
                </div>
                <DateFilterBar />
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-gradient-to-br from-sky-50 to-white p-4 rounded-2xl border border-sky-100 shadow-xs">
                  <div className="text-[11px] font-semibold text-slate-500">Total PDF Downloads</div>
                  <div className="text-xl font-black text-slate-900 mt-1">{fmtCount(3721)}</div>
                  <div className="text-[10px] font-bold text-emerald-600 mt-0.5">↑ +12.4%</div>
                </div>
                <div className="bg-gradient-to-br from-emerald-50 to-white p-4 rounded-2xl border border-emerald-100 shadow-xs">
                  <div className="text-[11px] font-semibold text-slate-500">Unique Users</div>
                  <div className="text-xl font-black text-slate-900 mt-1">{fmtCount(2146)}</div>
                  <div className="text-[10px] font-bold text-emerald-600 mt-0.5">↑ +9.5%</div>
                </div>
                <div className="bg-gradient-to-br from-amber-50 to-white p-4 rounded-2xl border border-amber-100 shadow-xs">
                  <div className="text-[11px] font-semibold text-slate-500">PDF Revenue</div>
                  <div className="text-xl font-black text-slate-900 mt-1">{fmtRupee(276500)}</div>
                  <div className="text-[10px] font-bold text-emerald-600 mt-0.5">↑ +9.6%</div>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-white p-4 rounded-2xl border border-purple-100 shadow-xs">
                  <div className="text-[11px] font-semibold text-slate-500">Avg. Per Download</div>
                  <div className="text-xl font-black text-slate-900 mt-1">{pricingConfig.pdfFree ? '₹ 0' : `₹ ${pricingConfig.pdfPrice}`}</div>
                </div>
              </div>

              {/* Middle Row: Trend + Pricing Editor + Revenue Summary */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-slate-800">PDF Downloads Trend</h3>
                    <div className="flex bg-slate-100 p-0.5 rounded-lg text-[10px] font-bold">
                      {(['Downloads', 'Revenue'] as const).map(t => (
                        <button key={t} onClick={() => setPdfChartTab(t)} className={`px-2.5 py-1 rounded-md ${pdfChartTab === t ? 'bg-[#0E7C86] text-white' : 'text-slate-600'}`}>{t}</button>
                      ))}
                    </div>
                  </div>
                  <AreaLineChart
                    yPrefix={pdfChartTab === 'Downloads' ? '' : '₹ '}
                    points={[
                      { label: '1 Nov', value: pdfChartTab === 'Downloads' ? 60 : 18000 },
                      { label: '5 Nov', value: pdfChartTab === 'Downloads' ? 120 : 36000 },
                      { label: '10 Nov', value: pdfChartTab === 'Downloads' ? 190 : 57000 },
                      { label: '15 Nov', value: pdfChartTab === 'Downloads' ? 210 : 63000 },
                      { label: '20 Nov', value: pdfChartTab === 'Downloads' ? 310 : 93000 },
                      { label: '25 Nov', value: pdfChartTab === 'Downloads' ? 345 : 103500 },
                      { label: '30 Nov', value: pdfChartTab === 'Downloads' ? 430 : 129000 }
                    ]}
                    fillId="pdfTrendGrad"
                  />
                </div>

                {/* Calculator PDF Pricing */}
                <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between space-y-3 text-xs">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">Calculator PDF Pricing</h3>
                    <p className="text-[11px] text-slate-500">Set the price for quotation PDF downloads.</p>
                  </div>
                  <div className="space-y-2">
                    <label className="block font-semibold text-slate-600">Price per PDF Download</label>
                    <div className="flex items-center justify-between gap-3">
                      <div className="relative flex-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-500">₹</span>
                        <input
                          type="number"
                          disabled={pdfMakeFree}
                          value={pdfMakeFree ? 0 : pdfPriceInput}
                          onChange={e => setPdfPriceInput(e.target.value)}
                          className="w-full pl-7 pr-3 py-2 rounded-xl border border-slate-200 font-bold text-slate-900 disabled:bg-slate-100"
                        />
                      </div>
                      <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer shrink-0">
                        <span>Make it Free</span>
                        <input type="checkbox" checked={pdfMakeFree} onChange={e => setPdfMakeFree(e.target.checked)} className="w-4 h-4 accent-[#0E7C86]" />
                      </label>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-100 text-[11px] text-sky-800">
                    Changes will apply to new downloads only.
                  </div>
                  <button onClick={handleUpdatePdfPricing} className="w-full py-2.5 rounded-xl bg-[#0E7C86] hover:bg-[#0b636b] text-white font-bold">
                    Update Price
                  </button>
                </div>

                {/* Revenue Summary */}
                <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3 text-xs">
                  <h3 className="text-sm font-bold text-slate-800">Revenue Summary</h3>
                  <div className="space-y-2.5">
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-100 flex justify-between">
                      <span className="text-slate-600 font-semibold">PDF Revenue (This Month)</span>
                      <span className="font-black text-slate-900">₹ 2,76,500</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex justify-between">
                      <span className="text-slate-600 font-semibold">PDF Revenue (This Week)</span>
                      <span className="font-bold text-slate-900">₹ 68,700</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex justify-between">
                      <span className="text-slate-600 font-semibold">PDF Revenue (Today)</span>
                      <span className="font-bold text-slate-900">₹ 9,570</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex justify-between">
                      <span className="text-slate-600 font-semibold">Total Downloads</span>
                      <span className="font-bold text-slate-900">3,721</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* PDF Downloads Table */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    {([
                      { k: 'all', label: 'All Downloads (3,721)' },
                      { k: 'paid', label: 'Paid Downloads (3,509)' },
                      { k: 'free', label: 'Free Downloads (212)' }
                    ] as const).map(t => (
                      <button key={t.k} onClick={() => setPdfTab(t.k)} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${pdfTab === t.k ? 'bg-[#0E7C86] text-white' : 'bg-slate-100 text-slate-600'}`}>
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <input value={pdfSearch} onChange={e => setPdfSearch(e.target.value)} placeholder="Search user, calculator, ID..." className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs" />
                    <button onClick={() => exportCsv('calculator_pdfs.csv', filteredPdfs)} className="px-3 py-1.5 rounded-xl bg-[#0E7C86] text-white text-xs font-bold flex items-center gap-1">
                      <Download className="w-3.5 h-3.5" /> Download Report
                    </button>
                  </div>
                </div>

                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 border-y border-slate-200">
                      <tr>
                        <th className="p-2.5">User</th>
                        <th className="p-2.5">Calculator Type</th>
                        <th className="p-2.5">Amount</th>
                        <th className="p-2.5">Payment ID</th>
                        <th className="p-2.5">Download Date & Time</th>
                        <th className="p-2.5">Status</th>
                        <th className="p-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredPdfs.map(p => (
                        <tr key={p.id}>
                          <td className="p-2.5">
                            <div className="font-bold text-slate-800">{p.user}</div>
                            <div className="text-[10px] text-slate-500">{p.phone}</div>
                          </td>
                          <td className="p-2.5 font-semibold text-slate-700">{p.calcType}</td>
                          <td className="p-2.5 font-bold text-slate-900">₹ {p.amount}</td>
                          <td className="p-2.5 font-mono text-slate-500">{p.id}</td>
                          <td className="p-2.5 text-slate-500">{p.date}</td>
                          <td className="p-2.5">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.status === 'Success' ? 'bg-emerald-100 text-emerald-700' : 'bg-sky-100 text-sky-700'}`}>
                              {p.status}
                            </span>
                          </td>
                          <td className="p-2.5 text-right">
                            <button onClick={() => showToast(`Opening PDF ${p.id}...`)} className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200"><Download className="w-3.5 h-3.5" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden space-y-2">
                  {filteredPdfs.map(p => (
                    <div key={p.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-bold text-slate-900">{p.user}</div>
                        <div className="text-[11px] text-slate-600">{p.calcType}</div>
                        <div className="text-[10px] text-slate-400">{p.id} • {p.date}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-slate-900">₹ {p.amount}</div>
                        <span className="text-[10px] font-bold text-emerald-600">{p.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* 7. PARTNERS (image copy 33.png) */}
          {/* ================================================================= */}
          {activeSection === 'partners' && (
            <div className="max-w-[1400px] mx-auto space-y-4">
              {/* Top Banner + Partner Status */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-9 rounded-2xl overflow-hidden bg-[#093649] text-white relative shadow-sm min-h-[195px] flex items-center">
                  <img
                    src="/assets/admin_partner_banner.jpg"
                    alt="BuildMitra Partners"
                    className="absolute inset-0 w-full h-full object-cover object-right sm:object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#093649]/95 via-[#093649]/80 to-[#093649]/20 pointer-events-none" />
                  <div className="p-5 sm:p-6 relative z-10 w-full sm:w-2/3 space-y-2.5">
                    <h2 className="text-xl sm:text-2xl font-black drop-shadow-xs">
                      Become a <span className="text-amber-400 italic">BuildMitra Partner</span>
                    </h2>
                    <p className="text-xs text-teal-50 drop-shadow-xs">Earn more by referring materials, services, labour, real estate leads, loans & more.</p>
                    <div className="flex flex-wrap gap-3 text-[11px] font-semibold text-teal-50 pt-1">
                      <span>• Refer Customers</span>
                      <span>• Earn Commissions</span>
                      <span>• Track Real-time Earnings</span>
                      <span>• Grow Your Business</span>
                    </div>
                    <button onClick={() => showToast('Partner referral portal link copied!')} className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-400 hover:bg-amber-500 text-slate-900 text-xs font-black shadow-md">
                      <span>Start Referring Today</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between text-xs">
                  <div className="text-center space-y-1">
                    <div className="text-sm font-black text-slate-900">Partner Status</div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[11px]">
                      <CheckCircle2 className="w-3 h-3" /> Verified Partner
                    </span>
                  </div>
                  <div className="space-y-2 pt-3 border-t border-slate-100 mt-3">
                    <div className="flex justify-between"><span className="text-slate-500">Partner ID</span><span className="font-bold text-slate-800">BM-PAR-10458</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Joined On</span><span className="font-bold text-slate-800">15 Oct 2026</span></div>
                    <div className="flex justify-between items-center"><span className="text-slate-500">Partner Level</span><span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">Gold Partner</span></div>
                  </div>
                </div>
              </div>

              {/* 6 Category Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { title: 'Construction Materials', desc: 'Cement, TMT, M-Sand, Bricks, Electrical, Plumbing & more', img: '/assets/cat_steel.jpg', bg: 'from-sky-50 to-white border-sky-100' },
                  { title: 'Home & Civil Services', desc: 'Painters, Plumbers, Electricians, Carpenters, Waterproofing', img: '/assets/services.jpg', bg: 'from-amber-50 to-white border-amber-100' },
                  { title: 'Labour Net', desc: 'Masons, Bar-benders, Helpers & Skilled Workforce', img: '/assets/labour.jpg', bg: 'from-emerald-50 to-white border-emerald-100' },
                  { title: 'Real Estate Hub', desc: 'Guidance Value, FMV, Transactions & DIY Land Survey', img: '/assets/real-estate.jpg', bg: 'from-purple-50 to-white border-purple-100' },
                  { title: '19 Engineering Calculators', desc: 'Concrete, Steel, Tile, Paint, Structural & Electrical', img: '/assets/engineering.jpg', bg: 'from-cyan-50 to-white border-cyan-100' },
                  { title: 'Home Loan & Affiliate', desc: 'Loan EMI Planner & Partner Referral Program', img: '/assets/home-loans.jpg', bg: 'from-rose-50 to-white border-rose-100' }
                ].map(card => (
                  <div key={card.title} className={`bg-gradient-to-b ${card.bg} rounded-2xl border p-3 shadow-xs flex flex-col justify-between text-center`}>
                    <div>
                      <img src={card.img} alt={card.title} className="w-full h-20 rounded-xl object-cover mb-2.5" />
                      <h4 className="text-xs font-black text-slate-900 leading-snug">{card.title}</h4>
                      <p className="text-[10px] text-slate-500 mt-1 line-clamp-2">{card.desc}</p>
                    </div>
                    <button onClick={() => showToast(`Opened ${card.title} partner referral link`)} className="mt-3 w-full py-1.5 rounded-full bg-[#8CE043] hover:bg-[#7ad12f] text-slate-900 font-bold text-[11px]">
                      Refer & Earn →
                    </button>
                  </div>
                ))}
              </div>

              {/* Earnings + Commission Donut + Performance */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                  <h3 className="text-sm font-bold text-slate-800 mb-3">Earnings Overview</h3>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                      <div className="text-[10px] text-slate-500 font-semibold">Total Earnings</div>
                      <div className="text-base font-black text-slate-900 mt-0.5">₹ 1,28,500</div>
                      <div className="text-[10px] text-emerald-600 font-bold">↑ +24.3%</div>
                    </div>
                    <div className="p-3 rounded-xl bg-sky-50 border border-sky-100">
                      <div className="text-[10px] text-slate-500 font-semibold">Confirmed</div>
                      <div className="text-base font-black text-slate-900 mt-0.5">₹ 96,000</div>
                      <div className="text-[10px] text-emerald-600 font-bold">↑ +18.7%</div>
                    </div>
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-100">
                      <div className="text-[10px] text-slate-500 font-semibold">Pending</div>
                      <div className="text-base font-black text-slate-900 mt-0.5">₹ 21,500</div>
                    </div>
                    <div className="p-3 rounded-xl bg-purple-50 border border-purple-100">
                      <div className="text-[10px] text-slate-500 font-semibold">Paid Out</div>
                      <div className="text-base font-black text-slate-900 mt-0.5">₹ 11,000</div>
                      <div className="text-[10px] text-emerald-600 font-bold">↑ +12.0%</div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                  <h3 className="text-sm font-bold text-slate-800 mb-3">Commission by Category</h3>
                  <DonutChart
                    centerTop="₹ 1,28,500"
                    centerBottom="Total"
                    size={115}
                    slices={[
                      { label: 'Materials', value: 38, displayValue: '₹ 48,830', percent: '38%', color: '#2563EB' },
                      { label: 'Services', value: 22, displayValue: '₹ 28,270', percent: '22%', color: '#65A30D' },
                      { label: 'Labour Net', value: 14, displayValue: '₹ 17,990', percent: '14%', color: '#F59E0B' },
                      { label: 'Real Estate', value: 10, displayValue: '₹ 12,850', percent: '10%', color: '#8B5CF6' },
                      { label: 'Calculators', value: 8, displayValue: '₹ 10,280', percent: '8%', color: '#0EA5E9' },
                      { label: 'Home Loan', value: 8, displayValue: '₹ 10,280', percent: '8%', color: '#EC4899' }
                    ]}
                  />
                </div>

                <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
                  <h3 className="text-sm font-bold text-slate-800">Partner Performance</h3>
                  <div className="grid grid-cols-4 gap-2 text-center text-xs">
                    <div className="p-2 rounded-xl bg-slate-50"><div className="font-black text-slate-900">142</div><div className="text-[10px] text-slate-500">Referrals</div></div>
                    <div className="p-2 rounded-xl bg-slate-50"><div className="font-black text-slate-900">86</div><div className="text-[10px] text-slate-500">Conversions</div></div>
                    <div className="p-2 rounded-xl bg-slate-50"><div className="font-black text-slate-900">₹ 9.2L</div><div className="text-[10px] text-slate-500">Sales</div></div>
                    <div className="p-2 rounded-xl bg-slate-50"><div className="font-black text-emerald-600">12.4%</div><div className="text-[10px] text-slate-500">Rate</div></div>
                  </div>
                  <AreaLineChart
                    height={110}
                    yPrefix=""
                    points={[
                      { label: '1 Nov', value: 12 },
                      { label: '10 Nov', value: 26 },
                      { label: '20 Nov', value: 38 },
                      { label: '30 Nov', value: 52 }
                    ]}
                    fillId="partnerPerfGrad"
                  />
                </div>
              </div>

              {/* Bottom Row matching image copy 33.png: Quick Actions + Partner Program & Commission + Recent Activities */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Quick Actions */}
                <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mb-3">
                    <Sparkles className="w-4 h-4 text-teal-600" />
                    <span>Quick Actions</span>
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5 flex-1">
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText('https://build-mitra.vercel.app/partner/register?ref=BM-PAR-10458');
                        showToast('Partner referral link copied to clipboard!');
                      }}
                      className="p-3 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-100 flex flex-col items-center justify-center gap-1.5 text-center transition-colors"
                    >
                      <Share2 className="w-5 h-5 text-sky-600" />
                      <span className="text-[11px] font-bold text-slate-700 leading-tight">Get Referral Link</span>
                    </button>
                    <button
                      onClick={() => showToast('Partner invitation link ready to share via WhatsApp & Email!')}
                      className="p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 flex flex-col items-center justify-center gap-1.5 text-center transition-colors"
                    >
                      <Users className="w-5 h-5 text-emerald-600" />
                      <span className="text-[11px] font-bold text-slate-700 leading-tight">Invite Partners</span>
                    </button>
                    <button
                      onClick={() => showToast('Downloading BuildMitra Partner Marketing Kit (PDF + Banners)...')}
                      className="p-3 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-100 flex flex-col items-center justify-center gap-1.5 text-center transition-colors"
                    >
                      <Download className="w-5 h-5 text-purple-600" />
                      <span className="text-[11px] font-bold text-slate-700 leading-tight">Download Marketing Kit</span>
                    </button>
                    <button
                      onClick={() => showToast('Campaign creatives & WhatsApp templates opened!')}
                      className="p-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-100 flex flex-col items-center justify-center gap-1.5 text-center transition-colors"
                    >
                      <Megaphone className="w-5 h-5 text-amber-600" />
                      <span className="text-[11px] font-bold text-slate-700 leading-tight">Share Campaigns</span>
                    </button>
                  </div>
                </div>

                {/* Partner Program & Commission */}
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-slate-800">Partner Program & Commission</h3>
                    <button onClick={() => setPricingModalOpen(true)} className="text-xs font-bold text-teal-700 hover:underline">
                      View All Plans →
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 border-y border-slate-200">
                        <tr>
                          <th className="p-2.5">Category</th>
                          <th className="p-2.5">Commission Type</th>
                          <th className="p-2.5 text-right">Commission Rate</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {[
                          ['Construction Materials', 'On Order Value', '1% – 3%'],
                          ['Home & Civil Services', 'On Booking Value', '5% – 12%'],
                          ['Labour Net', 'On Booking Value', '3% – 8%'],
                          ['Real Estate (Leads)', 'On Successful Lead', '₹ 1,000 – ₹ 5,000'],
                          ['Engineering Calculators (Paid)', 'On PDF/BOQ Download', '10%'],
                          ['Home Loan (Disbursement)', 'On Loan Disbursed Amount', '0.25% – 1.5%']
                        ].map(([cat, type, rate]) => (
                          <tr key={cat}>
                            <td className="p-2.5 font-bold text-slate-800">{cat}</td>
                            <td className="p-2.5 text-slate-600">{type}</td>
                            <td className="p-2.5 text-right"><span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold">{rate}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Recent Activities */}
                <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                      <Bell className="w-4 h-4 text-teal-600" />
                      <span>Recent Activities</span>
                    </h3>
                    <button onClick={() => navigateTo('payments')} className="text-xs font-bold text-teal-700 hover:underline">
                      View All →
                    </button>
                  </div>
                  <div className="space-y-2.5 text-xs">
                    {[
                      { badge: '✓', badgeCls: 'bg-emerald-100 text-emerald-700', text: 'Commission of ₹4,500 confirmed for Materials Order #BM23891', time: 'Today, 11:24 AM' },
                      { badge: 'U', badgeCls: 'bg-sky-100 text-sky-700', text: 'New referral: Rajesh Kumar (Services Booking)', time: 'Today, 10:05 AM' },
                      { badge: '₹', badgeCls: 'bg-purple-100 text-purple-700', text: '₹12,000 commission paid to your wallet', time: 'Yesterday, 06:30 PM' },
                      { badge: 'L', badgeCls: 'bg-amber-100 text-amber-700', text: 'New lead received for Home Loan (₹50L)', time: 'Yesterday, 03:12 PM' }
                    ].map((act, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-2.5">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black shrink-0 ${act.badgeCls}`}>
                            {act.badge}
                          </span>
                          <span className="font-semibold text-slate-700 leading-snug">{act.text}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 whitespace-nowrap shrink-0">{act.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Live Partner Directory & KYC Approvals */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-slate-800">Partner Directory & KYC Approvals</h3>
                  <span className="text-[11px] font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full">
                    {partners.filter(p => p.status === 'Pending Approval').length} Pending
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  {partners.map(p => (
                    <div key={p.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-2">
                      <div>
                        <div className="font-bold text-slate-900">{p.businessName}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{p.name} • {p.category} • {p.phone}</div>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          p.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : p.status === 'Rejected' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                        }`}>{p.status}</span>
                        {p.status === 'Pending Approval' && (
                          <div className="flex items-center gap-1.5">
                            <button onClick={() => handlePartnerAction(p.id, 'Approved')} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[10px]">Approve</button>
                            <button onClick={() => handlePartnerAction(p.id, 'Rejected')} className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold text-[10px]">Reject</button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (image copy 39.png) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 px-2 py-1.5 flex items-center justify-around z-40 shadow-lg">
        {[
          { key: 'dashboard' as AdminSectionKey, label: 'Dashboard', icon: LayoutGrid },
          { key: 'users' as AdminSectionKey, label: 'Users', icon: Users },
          { key: 'payments' as AdminSectionKey, label: 'Payments', icon: CreditCard },
          { key: '3d_models' as AdminSectionKey, label: '3D Models', icon: Box }
        ].map(tab => {
          const Icon = tab.icon;
          const active = activeSection === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => navigateTo(tab.key)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all ${
                active ? 'bg-[#0E7C86] text-white' : 'text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
        <button
          onClick={() => setMobileDrawerOpen(true)}
          className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[10px] font-bold ${
            ['subscriptions', 'calculator_pdfs', 'partners'].includes(activeSection) ? 'bg-[#0E7C86] text-white' : 'text-slate-500'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>More</span>
        </button>
      </nav>

      {/* Modals */}
      <UserProfileModal user={viewingUser} onClose={() => setViewingUser(null)} onToggleStatus={handleToggleUserStatus} />
      <AddUserModal open={addUserOpen} onClose={() => setAddUserOpen(false)} onSave={handleAddUser} />
      <PlanModal open={planModalOpen} editingPlan={editingPlan} onClose={() => setPlanModalOpen(false)} onSave={handleSavePlan} />
      <PricingSettingsModal open={pricingModalOpen} config={pricingConfig} onClose={() => setPricingModalOpen(false)} onSave={handleSavePricing} />

      {/* Custom Date Range Modal */}
      {showCustomDateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-sm p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">Select Custom Date Range</h3>
              <button onClick={() => setShowCustomDateModal(false)}><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-600 mb-1">From</label>
                <input type="date" value={customDates.from} onChange={e => setCustomDates({ ...customDates, from: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">To</label>
                <input type="date" value={customDates.to} onChange={e => setCustomDates({ ...customDates, to: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              </div>
            </div>
            <button
              onClick={() => { setDateRange('custom'); setShowCustomDateModal(false); showToast(`Applied custom range: ${customDates.from} to ${customDates.to}`); }}
              className="w-full py-2 rounded-xl bg-[#0E7C86] text-white font-bold"
            >
              Apply Range
            </button>
          </div>
        </div>
      )}

      {/* Banner Modal */}
      {bannerModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={e => {
              e.preventDefault();
              if (!bannerInput.title) return;
              setBanners(prev => [{ title: bannerInput.title, highlight: bannerInput.highlight || 'Live Now', subtitle: bannerInput.subtitle || 'Updated via BuildMitra Admin Panel', image: '/assets/admin_hero_villa.jpg' }, ...prev]);
              addAudit('banner', `Added new banner: "${bannerInput.title}"`);
              setBannerModalOpen(false);
              setBannerInput({ title: '', highlight: '', subtitle: '' });
              showToast('New banner published to Dashboard & Website!');
            }}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-5 space-y-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">Add / Update Platform Banner</h3>
              <button type="button" onClick={() => setBannerModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <input required placeholder="Banner Title (e.g. Build Smarter)" value={bannerInput.title} onChange={e => setBannerInput({ ...bannerInput, title: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
            <input placeholder="Highlighted Subtitle (e.g. Design Faster)" value={bannerInput.highlight} onChange={e => setBannerInput({ ...bannerInput, highlight: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
            <textarea rows={2} placeholder="Description..." value={bannerInput.subtitle} onChange={e => setBannerInput({ ...bannerInput, subtitle: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#0E7C86] text-white font-bold">Publish Banner</button>
          </form>
        </div>
      )}

      {/* Announcement Modal */}
      {announceModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={e => {
              e.preventDefault();
              if (!announceInput.trim()) return;
              setAnnouncements(prev => [{ badge: 'New', badgeCls: 'bg-emerald-100 text-emerald-700', text: announceInput.trim(), date: '01 Dec 2026' }, ...prev]);
              addAudit('announce', `Published announcement: "${announceInput.trim()}"`);
              setAnnounceInput('');
              setAnnounceModalOpen(false);
              showToast('Platform announcement published!');
            }}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-5 space-y-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">Platform Announcements</h3>
              <button type="button" onClick={() => setAnnounceModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <input required placeholder="Announcement message..." value={announceInput} onChange={e => setAnnounceInput(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#5BB62D] text-white font-bold">Broadcast Announcement</button>
          </form>
        </div>
      )}
    </div>
  );
};
