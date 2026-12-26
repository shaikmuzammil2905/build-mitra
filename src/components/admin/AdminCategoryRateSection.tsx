import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  CreditCard,
  Crown,
  Download,
  Edit3,
  Eye,
  Globe,
  IndianRupee,
  Layers,
  ListChecks,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  PauseCircle,
  Phone,
  Plus,
  RotateCcw,
  Ruler,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  TrendingUp,
  Truck,
  Upload,
  UserCheck,
  Users,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import {
  formatINR2,
  generateAll240RateItems,
  INITIAL_LOCATION_RATES,
  INITIAL_MEASUREMENT_UNITS,
  INITIAL_RATE_SUBMISSIONS,
  INITIAL_SCOPE_TYPES,
  INITIAL_UNIVERSAL_CATEGORIES,
  LocationRateItem,
  MeasurementUnit,
  PartnerRateSubmission,
  ScopeTypeItem,
  UniversalCategory,
  UniversalRateItem,
} from '../../data/rateCardMasterData';

type SubModuleTab =
  | 'categories'
  | 'items'
  | 'units'
  | 'scope'
  | 'l1_rates'
  | 'location_rates'
  | 'approvals'
  | 'providers'
  | 'suppliers';

interface Props {
  onShowToast: (msg: string) => void;
  onExportCsv: (filename: string, rows: Record<string, any>[]) => void;
}

const SUB_TABS: { key: SubModuleTab; label: string; icon: React.ElementType }[] = [
  { key: 'categories', label: 'Categories', icon: Layers },
  { key: 'items', label: 'Service & Material Items', icon: ListChecks },
  { key: 'units', label: 'Measurement Units', icon: Ruler },
  { key: 'scope', label: 'Scope Master', icon: ClipboardCheck },
  { key: 'l1_rates', label: 'L1 Base Rates', icon: IndianRupee },
  { key: 'location_rates', label: 'Location-wise Rates', icon: MapPin },
  { key: 'approvals', label: 'Rate Card Approvals', icon: ShieldCheck },
  { key: 'providers', label: 'Service Providers', icon: Users },
  { key: 'suppliers', label: 'Material Suppliers', icon: Truck },
];

const scopeBadgeClass = (scope: string) => {
  if (scope.includes('Labour Only')) return 'bg-sky-50 text-sky-700 border-sky-200';
  if (scope.includes('Labour + Material')) return 'bg-purple-50 text-purple-700 border-purple-200';
  if (scope.includes('Turnkey')) return 'bg-amber-50 text-amber-800 border-amber-200';
  if (scope.includes('Material Supply')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  return 'bg-slate-100 text-slate-700 border-slate-200';
};

const unitTypeClass = (type: string) => {
  if (type === 'Area') return 'bg-blue-50 text-blue-700';
  if (type === 'Length') return 'bg-purple-50 text-purple-700';
  if (type === 'Volume') return 'bg-rose-50 text-rose-700';
  if (type === 'Time') return 'bg-amber-50 text-amber-700';
  if (type === 'Service') return 'bg-teal-50 text-teal-700';
  if (type === 'Weight') return 'bg-indigo-50 text-indigo-700';
  return 'bg-slate-100 text-slate-700';
};

export const AdminCategoryRateSection: React.FC<Props> = ({ onShowToast, onExportCsv }) => {
  const [activeTab, setActiveTab] = useState<SubModuleTab>('categories');

  // Master States
  const [categories, setCategories] = useState<UniversalCategory[]>(INITIAL_UNIVERSAL_CATEGORIES);
  const [selectedCatId, setSelectedCatId] = useState<string>('CAT-01');
  const [catSearch, setCatSearch] = useState('');
  const [catSubTab, setCatSubTab] = useState<'items' | 'units' | 'scope' | 'l1' | 'loc' | 'plans'>('items');
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCatForm, setNewCatForm] = useState({
    name: '',
    type: 'Service' as 'Service' | 'Supplier' | 'Both',
    description: '',
    order: 31,
  });

  const [editingRateItem, setEditingRateItem] = useState<UniversalRateItem | null>(null);
  const [editingCategory, setEditingCategory] = useState<UniversalCategory | null>(null);
  const [editingLocRate, setEditingLocRate] = useState<LocationRateItem | null>(null);
  const [unitModalOpen, setUnitModalOpen] = useState(false);
  const [scopeModalOpen, setScopeModalOpen] = useState(false);

  const [capPct, setCapPct] = useState<number>(0);
  const [rateItems, setRateItems] = useState<UniversalRateItem[]>(() => generateAll240RateItems(0));
  const [itemFilterCat, setItemFilterCat] = useState<string>('CAT-01');
  const [itemFilterType, setItemFilterType] = useState<string>('All');
  const [itemSearch, setItemSearch] = useState('');
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [newItemForm, setNewItemForm] = useState({
    categoryId: 'CAT-01',
    code: '',
    hsnSac: '995473',
    gstPct: 18,
    name: '',
    itemType: 'Core' as 'Core' | 'Turnkey' | 'Bulk',
    unit: 'Sq. ft.',
    scope: 'Labour + Material',
    l1Rate: 20,
    visibleInMarketplace: true,
  });

  const handleGlobalCapChange = (nextCap: number) => {
    const safeCap = Math.max(0, Math.min(25, nextCap));
    setCapPct(safeCap);
    setRateItems((prev) =>
      prev.map((item) => ({
        ...item,
        maxMarkupPct: safeCap,
        maxRate: Number((item.l1Rate * (1 + safeCap / 100)).toFixed(2)),
      }))
    );
    onShowToast(`Updated max cap rule to +${safeCap}% across master rate items.`);
  };

  // Units Master
  const [units, setUnits] = useState<MeasurementUnit[]>(INITIAL_MEASUREMENT_UNITS);
  const [unitSearch, setUnitSearch] = useState('');
  const [unitForm, setUnitForm] = useState<{
    id?: string;
    name: string;
    code: string;
    type: MeasurementUnit['type'];
    active: boolean;
  }>({ name: '', code: '', type: 'Area', active: true });

  // Scope Master
  const [scopes, setScopes] = useState<ScopeTypeItem[]>(INITIAL_SCOPE_TYPES);
  const [scopeSearch, setScopeSearch] = useState('');
  const [scopeForm, setScopeForm] = useState<{
    id?: string;
    name: string;
    code: string;
    description: string;
    active: boolean;
  }>({ name: '', code: '', description: '', active: true });

  // L1 Base Rate Editor
  const [l1SelectedItemId, setL1SelectedItemId] = useState<string>('CAT-01-ITEM-2');
  const [l1RateDraft, setL1RateDraft] = useState<number>(20);
  const [l1UnitDraft, setL1UnitDraft] = useState<string>('Sq. ft.');
  const [l1ScopeDraft, setL1ScopeDraft] = useState<string>('Labour + Material');
  const [testPartnerRate, setTestPartnerRate] = useState<number>(21);

  // Location-wise Rates
  const [locationRates, setLocationRates] = useState<LocationRateItem[]>(INITIAL_LOCATION_RATES);
  const [locForm, setLocForm] = useState({
    categoryId: 'CAT-01',
    itemId: 'CAT-01-ITEM-2',
    state: 'Telangana',
    district: 'Hyderabad',
    city: 'Hitech City',
    pinCode: '500081',
    l1Rate: 22,
  });

  // Rate Card Approvals
  const [submissions, setSubmissions] = useState<PartnerRateSubmission[]>(INITIAL_RATE_SUBMISSIONS);
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string>('RC-2026-1189');

  // Service Providers (image copy 67.png)
  const [providers, setProviders] = useState([
    { id: 'SP-101', name: 'Sri Sai Painting Services', category: 'Painting & Texture', city: 'Hyderabad, Telangana', phone: '+91 98490 12345', email: 'srisai.painting@gmail.com', gst: '36ABCDE1234F1Z5', avatar: '/assets/provider_avatar.jpg', verified: true, status: 'Approved' },
    { id: 'SP-102', name: 'Spark Electricals', category: 'Electrical', city: 'Secunderabad', phone: '+91 98765 43210', email: 'spark.elec@gmail.com', gst: '36AACFS9012K1Z1', avatar: '/assets/provider_avatar.jpg', verified: true, status: 'Approved' },
    { id: 'SP-103', name: 'Aqua Plumbing Services', category: 'Plumbing', city: 'Hyderabad', phone: '+91 90000 11223', email: 'aqua.plumb@gmail.com', gst: '36BBCPD2211M1Z8', avatar: '/assets/provider_avatar.jpg', verified: true, status: 'Pending' },
    { id: 'SP-104', name: 'Venkat Materials & Tiling', category: 'Tiles & Flooring', city: 'Rangareddy', phone: '+91 98660 77889', email: 'venkat.tiles@gmail.com', gst: '36DDVMT5544L1Z3', avatar: '/assets/provider_avatar.jpg', verified: true, status: 'Approved' },
    { id: 'SP-105', name: 'RSR Constructions', category: 'Civil & Masonry', city: 'Medchal', phone: '+91 97000 55667', email: 'rsr.const@gmail.com', gst: '36CCRSR4455A1Z2', avatar: '/assets/provider_avatar.jpg', verified: true, status: 'Approved' },
  ]);
  const [selectedProviderId, setSelectedProviderId] = useState('SP-101');

  // Material Suppliers (image copy 68.png)
  const [suppliers, setSuppliers] = useState([
    { id: 'MS-201', name: 'VV Bricks & Blocks', categories: ['Bricks', 'Blocks', 'AAC Blocks'], catBadge: 'Bricks, Blocks', city: 'Hyderabad, Telangana', phone: '+91 98490 12345', email: 'vvbricks@gmail.com', gst: '36ABCDE1234F1Z5', rating: '4.8 (256)', thumb: '/assets/cat_bricks.jpg', status: 'Approved' },
    { id: 'MS-202', name: 'Sri Sai Cement Traders', categories: ['Cement', 'RMC'], catBadge: 'Cement, RMC', city: 'Secunderabad', phone: '+91 98765 43210', email: 'saisupply@gmail.com', gst: '36AACSS8877Q1Z4', rating: '4.7 (198)', thumb: '/assets/cat_cement.jpg', status: 'Approved' },
    { id: 'MS-203', name: 'Spark Steel & Hardware', categories: ['Steel', 'TMT', 'MS'], catBadge: 'Steel, TMT, MS', city: 'Hyderabad', phone: '+91 90000 11223', email: 'sparksteel@gmail.com', gst: '36DDPPS3321P1Z9', rating: '4.6 (174)', thumb: '/assets/cat_steel.jpg', status: 'Approved' },
    { id: 'MS-204', name: 'Color World Distributors', categories: ['Paints', 'Putty'], catBadge: 'Paints, Putty', city: 'Rangareddy', phone: '+91 98660 77889', email: 'colorworld@gmail.com', gst: '36EEPWD7744B1Z6', rating: '4.9 (312)', thumb: '/assets/cat_painting.jpg', status: 'Pending' },
    { id: 'MS-205', name: 'Aqua Pipes & Fittings', categories: ['Pipes', 'Fittings'], catBadge: 'Pipes, Fittings', city: 'Kukatpally', phone: '+91 93939 22100', email: 'aquapipes@gmail.com', gst: '36FFAPF9988N1Z2', rating: '4.5 (163)', thumb: '/assets/cat_plumbing.jpg', status: 'Approved' },
  ]);
  const [selectedSupplierId, setSelectedSupplierId] = useState('MS-201');

  const selectedCategory = categories.find((c) => c.id === selectedCatId) || categories[0];
  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(catSearch.toLowerCase())
  );
  const selectedCatItems = rateItems.filter((i) => i.categoryId === selectedCatId);

  const filteredRateItems = useMemo(() => {
    return rateItems.filter((item) => {
      if (itemFilterCat !== 'All' && item.categoryId !== itemFilterCat) return false;
      if (itemFilterType !== 'All' && item.itemType !== itemFilterType) return false;
      if (itemSearch && !item.name.toLowerCase().includes(itemSearch.toLowerCase())) return false;
      return true;
    });
  }, [rateItems, itemFilterCat, itemFilterType, itemSearch]);

  const selectedSubmission =
    submissions.find((s) => s.id === selectedSubmissionId) || submissions[0];
  const selectedProvider =
    providers.find((p) => p.id === selectedProviderId) || providers[0];
  const selectedSupplier =
    suppliers.find((s) => s.id === selectedSupplierId) || suppliers[0];
  const handleImportCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onShowToast(`Imported ${file.name} into Universal Rate Card master.`);
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatForm.name.trim()) return;
    const id = `CAT-${categories.length + 1}`;
    const created: UniversalCategory = {
      id,
      order: newCatForm.order || categories.length + 1,
      name: newCatForm.name.trim(),
      type: newCatForm.type,
      description: newCatForm.description || `${newCatForm.name.trim()} services & materials`,
      image: '/assets/services.jpg',
      active: true,
      allowRegistration: true,
      showToCustomers: true,
      providersCount: 0,
      suppliersCount: 0,
    };
    setCategories((prev) => [...prev, created]);
    setSelectedCatId(id);
    setCatModalOpen(false);
    setNewCatForm({ name: '', type: 'Service', description: '', order: categories.length + 2 });
    onShowToast(`Category "${created.name}" created.`);
  };

  const handleCreateRateItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemForm.name.trim()) return;
    const itemCode = newItemForm.code.trim().toUpperCase() || `${newItemForm.categoryId.replace('CAT-', 'ITM')}${String(rateItems.length + 1).padStart(4, '0')}`;
    if (rateItems.some((i) => i.code.toUpperCase() === itemCode)) {
      onShowToast(`Duplicate Item Code "${itemCode}" blocked. Please use a unique code.`);
      return;
    }
    const created: UniversalRateItem = {
      id: `${newItemForm.categoryId}-ITEM-${Date.now()}`,
      categoryId: newItemForm.categoryId,
      code: itemCode,
      hsnSac: newItemForm.hsnSac || '995473',
      gstPct: Number(newItemForm.gstPct) || 18,
      name: newItemForm.name.trim(),
      itemType: newItemForm.itemType,
      unit: newItemForm.unit,
      scope: newItemForm.scope,
      l1Rate: Number(newItemForm.l1Rate) || 0,
      maxMarkupPct: capPct,
      maxRate: Number(((Number(newItemForm.l1Rate) || 0) * (1 + capPct / 100)).toFixed(2)),
      effectiveFrom: '26 Dec 2026',
      visibleInMarketplace: newItemForm.visibleInMarketplace,
      active: true,
    };
    setRateItems((prev) => [created, ...prev]);
    setItemModalOpen(false);
    setNewItemForm({ ...newItemForm, code: '', name: '' });
    onShowToast(`Rate item ${created.code} "${created.name}" added (Max cap ${formatINR2(created.maxRate)}).`);
  };

  const handleSaveL1Rate = (e: React.FormEvent) => {
    e.preventDefault();
    setRateItems((prev) =>
      prev.map((item) =>
        item.id === l1SelectedItemId
          ? {
              ...item,
              l1Rate: l1RateDraft,
              unit: l1UnitDraft,
              scope: l1ScopeDraft,
              maxRate: Number((l1RateDraft * 1.1).toFixed(2)),
            }
          : item
      )
    );
    onShowToast(`Updated L1 Base Rate to ₹${l1RateDraft} (Max Cap ₹${(l1RateDraft * 1.1).toFixed(2)}).`);
  };

  const handleSaveUnit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!unitForm.name.trim() || !unitForm.code.trim()) return;
    if (unitForm.id) {
      setUnits((prev) => prev.map((u) => (u.id === unitForm.id ? { ...u, ...unitForm, id: u.id } : u)));
      onShowToast(`Updated measurement unit ${unitForm.name}.`);
    } else {
      setUnits((prev) => [
        { id: `U-${Date.now()}`, name: unitForm.name, code: unitForm.code.toUpperCase(), type: unitForm.type, active: unitForm.active },
        ...prev,
      ]);
      onShowToast(`Added measurement unit ${unitForm.name}.`);
    }
    setUnitForm({ name: '', code: '', type: 'Area', active: true });
  };

  const handleSaveScope = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scopeForm.name.trim() || !scopeForm.code.trim()) return;
    if (scopeForm.id) {
      setScopes((prev) => prev.map((s) => (s.id === scopeForm.id ? { ...s, ...scopeForm, id: s.id } : s)));
      onShowToast(`Updated scope "${scopeForm.name}".`);
    } else {
      setScopes((prev) => [
        { id: `SC-${Date.now()}`, name: scopeForm.name, code: scopeForm.code.toUpperCase(), description: scopeForm.description, active: scopeForm.active },
        ...prev,
      ]);
      onShowToast(`Added scope "${scopeForm.name}".`);
    }
    setScopeForm({ name: '', code: '', description: '', active: true });
  };

  const handleSaveLocationRate = (e: React.FormEvent) => {
    e.preventDefault();
    const targetItem = rateItems.find((i) => i.id === locForm.itemId) || rateItems[0];
    const created: LocationRateItem = {
      id: `LOC-${Date.now()}`,
      categoryId: locForm.categoryId,
      itemId: targetItem.id,
      itemName: targetItem.name,
      state: locForm.state,
      district: locForm.district,
      city: locForm.city,
      pinCode: locForm.pinCode,
      unit: targetItem.unit,
      scope: targetItem.scope,
      l1Rate: locForm.l1Rate,
      maxRate: Number((locForm.l1Rate * 1.1).toFixed(2)),
      active: true,
    };
    setLocationRates((prev) => [created, ...prev]);
    onShowToast(`Saved location rate for ${locForm.city} (${locForm.pinCode}).`);
  };

  const handleSubmissionAction = (id: string, status: PartnerRateSubmission['status']) => {
    setSubmissions((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    onShowToast(`Rate card ${id} marked as ${status}.`);
  };

  return (
    <div className="space-y-4">
      {/* Header + 6 Icon KPI Cards + 10 Stacked Sub-Module Tabs (image copy 60.png - 69.png) */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Category &amp; Rate Management
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage Categories, Service &amp; Material Items, Units, Scope, Rates, Providers, Suppliers and Subscription Plans — All in One Place
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs">
              <Upload className="w-3.5 h-3.5" />
              <span>Import Excel</span>
              <input type="file" accept=".csv,.xlsx,.xls" onChange={handleImportCsv} className="hidden" />
            </label>
            <button
              type="button"
              onClick={() =>
                onExportCsv(
                  'buildmitra_universal_rate_card.csv',
                  rateItems.map((i) => ({
                    Code: i.code,
                    Category: categories.find((c) => c.id === i.categoryId)?.name || i.categoryId,
                    Item: i.name,
                    Type: i.itemType,
                    Unit: i.unit,
                    Scope: i.scope,
                    L1_Base_Rate: i.l1Rate,
                    Max_Permissible_Rate: i.maxRate,
                    Status: i.active ? 'Active' : 'Inactive',
                  }))
                )
              }
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>
          </div>
        </div>

        {/* 5 Procurement KPI Cards (Subscription Revenue moved to Subscription Plans menu) */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {[
            { label: 'Categories', value: String(categories.length), icon: Layers, cardCls: 'bg-blue-50/70 border-blue-100', iconCls: 'bg-blue-100 text-[#2563EB]' },
            { label: 'Master Rate Items', value: String(rateItems.length), icon: ListChecks, cardCls: 'bg-rose-50/70 border-rose-100', iconCls: 'bg-rose-100 text-rose-600' },
            { label: 'Service Providers', value: '1,248', icon: Users, cardCls: 'bg-emerald-50/70 border-emerald-100', iconCls: 'bg-emerald-100 text-emerald-600' },
            { label: 'Material Suppliers', value: '316', icon: Truck, cardCls: 'bg-amber-50/70 border-amber-100', iconCls: 'bg-amber-100 text-amber-600' },
            { label: 'Flagged / Pending', value: String(submissions.filter((s) => s.status === 'Pending').length), icon: CheckCircle2, cardCls: 'bg-purple-50/70 border-purple-100', iconCls: 'bg-purple-100 text-purple-600' },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <div key={k.label} className={`rounded-2xl p-3 border flex items-center gap-2.5 ${k.cardCls}`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${k.iconCls}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-base font-extrabold text-slate-900 truncate">{k.value}</p>
                  <p className="text-[11px] font-semibold text-slate-600 truncate">{k.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Strict Cap Configurator */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
          <div className="flex items-center gap-2 font-bold text-slate-800">
            <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
            <span>Vendor Max Cap Rule (above L1 Base Rate):</span>
            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-[#1E3A8A]">+{capPct}%</span>
          </div>
          <div className="flex items-center gap-1.5">
            {[0, 5, 10].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => handleGlobalCapChange(pct)}
                className={`px-2.5 py-1 rounded-lg font-bold transition ${
                  capPct === pct ? 'bg-[#2563EB] text-white' : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                {pct === 0 ? '0% (Strict L1)' : `+${pct}%`}
              </button>
            ))}
          </div>
        </div>

        {/* 9 Stacked Icon + Label Sub-Module Tabs */}
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2">
          {SUB_TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTab(t.key)}
                className={`px-2 py-2.5 rounded-2xl border text-[11px] font-bold flex flex-col items-center justify-center gap-1.5 text-center transition ${
                  active
                    ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-sm'
                    : 'bg-slate-50/70 text-slate-700 border-slate-200 hover:bg-white hover:border-blue-300'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[#2563EB]'}`} />
                <span className="leading-tight line-clamp-2">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ============================================================ */}
      {/* TAB 1: CATEGORIES (image copy 60.png) */}
      {/* ============================================================ */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 bg-white rounded-3xl p-4 border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-slate-900">
                Categories ({categories.length})
              </h2>
              <button
                type="button"
                onClick={() => setCatModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Category
              </button>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={catSearch}
                onChange={(e) => setCatSearch(e.target.value)}
                placeholder="Search category..."
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {filteredCategories.map((c) => {
                const isSel = c.id === selectedCatId;
                const count = rateItems.filter((r) => r.categoryId === c.id).length;
                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedCatId(c.id)}
                    className={`p-2.5 rounded-2xl border flex items-center justify-between gap-2.5 cursor-pointer transition ${
                      isSel ? 'border-[#2563EB] bg-blue-50/70' : 'border-slate-100 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={c.image}
                        alt={c.name}
                        className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0 bg-white"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-slate-900 truncate">
                          {c.order}. {c.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {count} Items · {c.type}
                        </p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={c.active}
                      onChange={(e) => {
                        e.stopPropagation();
                        setCategories((prev) =>
                          prev.map((x) => (x.id === c.id ? { ...x, active: !x.active } : x))
                        );
                      }}
                      className="w-4 h-4 rounded text-emerald-600 shrink-0"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-8 bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <img
                  src={selectedCategory.image}
                  alt={selectedCategory.name}
                  className="w-14 h-14 rounded-2xl object-cover border border-slate-200 bg-white"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-extrabold text-slate-900">
                      {selectedCategory.name}
                    </h2>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        selectedCategory.active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {selectedCategory.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{selectedCategory.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingCategory({ ...selectedCategory })}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-blue-50 text-[#2563EB] text-xs font-bold flex items-center gap-1"
                  title="Edit Category"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (categories.length <= 1) return;
                    const rem = categories.filter((c) => c.id !== selectedCategory.id);
                    setCategories(rem);
                    setSelectedCatId(rem[0].id);
                    onShowToast(`Deleted category "${selectedCategory.name}"`);
                  }}
                  className="px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold flex items-center gap-1"
                  title="Delete Category"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNewItemForm({ ...newItemForm, categoryId: selectedCategory.id });
                    setItemModalOpen(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Item
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'items' as const, label: `Rate Items (${selectedCatItems.length})`, icon: ListChecks },
                { id: 'units' as const, label: 'Units', icon: Ruler },
                { id: 'scope' as const, label: 'Scope', icon: ClipboardCheck },
                { id: 'l1' as const, label: 'L1 Base Rate', icon: IndianRupee },
                { id: 'loc' as const, label: 'Location Rates', icon: MapPin },
                { id: 'plans' as const, label: 'Subscription Plans', icon: CreditCard },
              ].map((st) => {
                const Icon = st.icon;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setCatSubTab(st.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                      catSubTab === st.id
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{st.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[740px]">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                    <th className="py-2">Code</th>
                    <th>Item / Service Name</th>
                    <th>HSN/SAC</th>
                    <th>GST %</th>
                    <th>Unit</th>
                    <th>Scope of Work</th>
                    <th>L1 Base (₹)</th>
                    <th>Max (+{capPct}%)</th>
                    <th>Marketplace</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedCatItems.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="py-2.5 font-mono text-[11px] font-bold text-[#2563EB]">{item.code}</td>
                      <td className="font-bold text-slate-900">{item.name}</td>
                      <td className="font-mono text-[11px] text-slate-600">{item.hsnSac}</td>
                      <td>{item.gstPct}%</td>
                      <td>{item.unit}</td>
                      <td>
                        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${scopeBadgeClass(item.scope)}`}>
                          {item.scope}
                        </span>
                      </td>
                      <td className="font-bold">{formatINR2(item.l1Rate)}</td>
                      <td className="font-extrabold text-[#2563EB]">
                        {formatINR2(item.maxRate)}
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          checked={item.visibleInMarketplace}
                          onChange={() =>
                            setRateItems((prev) =>
                              prev.map((x) =>
                                x.id === item.id ? { ...x, visibleInMarketplace: !x.visibleInMarketplace } : x
                              )
                            )
                          }
                          className="w-4 h-4 rounded text-emerald-600"
                        />
                      </td>
                      <td>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingRateItem({ ...item })}
                            className="p-1.5 rounded-lg bg-blue-50 text-[#2563EB] hover:bg-blue-100"
                            title="Edit Item"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRateItems((prev) => prev.filter((x) => x.id !== item.id));
                              onShowToast(`Deleted ${item.name}`);
                            }}
                            className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                            title="Delete Item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 2: SERVICE & MATERIAL ITEMS (image copy 61.png) */}
      {/* ============================================================ */}
      {activeTab === 'items' && (
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Service &amp; Material Items ({filteredRateItems.length})
              </h2>
              <p className="text-xs text-slate-500">
                Create and manage service items and material items for each category with L1 base rate and maximum rate (+10%).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setItemModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Service / Material Item
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <select
              value={itemFilterCat}
              onChange={(e) => setItemFilterCat(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="All">All 30 Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={itemFilterType}
              onChange={(e) => setItemFilterType(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="All">All (Core, Turnkey, Bulk)</option>
              <option value="Core">Core Items</option>
              <option value="Turnkey">Turnkey</option>
              <option value="Bulk">Bulk</option>
            </select>
            <input
              type="text"
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
              placeholder="Search by item name..."
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          {/* Category Summary Strip with Icon Cards (image copy 61.png) */}
          {itemFilterCat !== 'All' && (() => {
            const cat = categories.find((c) => c.id === itemFilterCat) || categories[0];
            const coreCount = filteredRateItems.filter((i) => i.itemType === 'Core').length;
            const bulkCount = filteredRateItems.length - coreCount;
            const l1Sum = filteredRateItems.reduce((s, i) => s + i.l1Rate, 0);
            return (
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200/80 items-center">
                <div className="col-span-2 flex items-center gap-2.5">
                  <img src={cat.image} alt={cat.name} className="w-11 h-11 rounded-xl object-cover border border-slate-200 bg-white" />
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">{cat.name}</p>
                    <p className="text-[10px] text-slate-500 line-clamp-1">{cat.description}</p>
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-blue-50 border border-blue-100 flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-[#2563EB]" />
                  <div>
                    <p className="text-xs font-extrabold">{coreCount}</p>
                    <p className="text-[10px] text-slate-500">Core Items</p>
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-purple-50 border border-purple-100 flex items-center gap-2">
                  <Package className="w-4 h-4 text-purple-600" />
                  <div>
                    <p className="text-xs font-extrabold">{bulkCount}</p>
                    <p className="text-[10px] text-slate-500">Turnkey/Bulk</p>
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-amber-50 border border-amber-100 flex items-center gap-2">
                  <IndianRupee className="w-4 h-4 text-amber-600" />
                  <div>
                    <p className="text-xs font-extrabold">₹{l1Sum.toLocaleString('en-IN')}</p>
                    <p className="text-[10px] text-slate-500">L1 Base Value</p>
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-rose-50 border border-rose-100 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-rose-600" />
                  <div>
                    <p className="text-xs font-extrabold">₹{(l1Sum * 1.1).toLocaleString('en-IN')}</p>
                    <p className="text-[10px] text-slate-500">Max (+10%)</p>
                  </div>
                </div>
              </div>
            );
          })()}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                  <th className="py-2">Code</th>
                  <th>Type</th>
                  <th>Item / Service Name</th>
                  <th>Unit</th>
                  <th>Scope of Work</th>
                  <th>L1 Base (₹)</th>
                  <th>Max (+10%)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRateItems.slice(0, 40).map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-2.5 font-mono text-[11px] text-slate-500">{item.code}</td>
                    <td>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${item.itemType === 'Bulk' ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-[#2563EB]'}`}>
                        {item.itemType === 'Bulk' ? <Package className="w-3 h-3" /> : <Wrench className="w-3 h-3" />}
                        {item.itemType}
                      </span>
                    </td>
                    <td className="font-bold text-slate-900">{item.name}</td>
                    <td>{item.unit}</td>
                    <td>
                      <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${scopeBadgeClass(item.scope)}`}>
                        {item.scope}
                      </span>
                    </td>
                    <td className="font-bold">₹{item.l1Rate.toLocaleString('en-IN')}</td>
                    <td className="font-extrabold text-emerald-700">
                      ₹{item.maxRate.toLocaleString('en-IN')}
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingRateItem({ ...item })}
                          className="p-1.5 rounded-lg bg-[#2563EB] text-white hover:bg-blue-700"
                          title="Edit Item"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRateItems((prev) => prev.filter((x) => x.id !== item.id));
                            onShowToast(`Removed item ${item.name}`);
                          }}
                          className="p-1.5 rounded-lg bg-[#EF4444] text-white hover:bg-red-700"
                          title="Delete Item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 3: MEASUREMENT UNITS (image copy 62.png & 72.png) */}
      {/* ============================================================ */}
      {activeTab === 'units' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total Units', value: units.length, icon: Layers, cls: 'bg-blue-50 border-blue-100 text-[#2563EB]' },
              { label: 'Active Units', value: units.filter((u) => u.active).length, icon: CheckCircle2, cls: 'bg-emerald-50 border-emerald-100 text-emerald-600' },
              { label: 'Inactive Units', value: units.filter((u) => !u.active).length, icon: PauseCircle, cls: 'bg-amber-50 border-amber-100 text-amber-600' },
              { label: 'Recently Added', value: 0, icon: Plus, cls: 'bg-purple-50 border-purple-100 text-purple-600' },
            ].map((k) => {
              const Icon = k.icon;
              return (
                <div key={k.label} className={`rounded-2xl p-3.5 border flex items-center gap-3 ${k.cls}`}>
                  <div className="w-9 h-9 rounded-xl bg-white/80 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-lg font-extrabold text-slate-900">{k.value}</p>
                    <p className="text-[11px] font-semibold text-slate-600">{k.label}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
              <h2 className="text-base font-extrabold text-slate-900">
                Measurement Units ({units.length})
              </h2>
              <input
                type="text"
                value={unitSearch}
                onChange={(e) => setUnitSearch(e.target.value)}
                placeholder="Search unit (e.g. Sq. ft., Kg, Day...)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <div className="overflow-x-auto max-h-[440px]">
                <table className="w-full text-left text-xs min-w-[460px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                      <th className="py-2">Unit Name</th>
                      <th>Code</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {units
                      .filter((u) => u.name.toLowerCase().includes(unitSearch.toLowerCase()))
                      .map((u) => (
                        <tr key={u.id}>
                          <td className="py-2.5 font-bold text-slate-900">{u.name}</td>
                          <td className="font-mono text-slate-600">{u.code}</td>
                          <td>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${unitTypeClass(u.type)}`}>
                              {u.type}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                u.active ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {u.active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="flex items-center gap-1.5 py-2">
                            <button
                              type="button"
                              onClick={() => { setUnitForm(u); setUnitModalOpen(true); }}
                              className="p-1.5 rounded-lg bg-blue-50 text-[#2563EB]"
                              title="Edit Unit"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setUnits((prev) => prev.filter((x) => x.id !== u.id))}
                              className="p-1.5 rounded-lg bg-red-50 text-red-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            <form
              onSubmit={handleSaveUnit}
              className="lg:col-span-4 bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3 h-fit"
            >
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <Ruler className="w-4 h-4 text-[#2563EB]" /> Add / Edit Unit
              </h3>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Unit Name *</label>
                <input
                  type="text"
                  required
                  value={unitForm.name}
                  onChange={(e) => setUnitForm({ ...unitForm, name: e.target.value })}
                  placeholder="e.g. Square Feet"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Unit Code *</label>
                <input
                  type="text"
                  required
                  value={unitForm.code}
                  onChange={(e) => setUnitForm({ ...unitForm, code: e.target.value })}
                  placeholder="e.g. SQFT"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Unit Type</label>
                <select
                  value={unitForm.type}
                  onChange={(e) => setUnitForm({ ...unitForm, type: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  {['Area', 'Length', 'Volume', 'Time', 'Service', 'Weight', 'Quantity'].map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold"
              >
                Save Unit
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 4: SCOPE MASTER (image copy 63.png & 71.png) */}
      {/* ============================================================ */}
      {activeTab === 'scope' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total Scope Types', value: scopes.length, icon: Layers, cls: 'bg-blue-50 border-blue-100 text-[#2563EB]' },
              { label: 'Active', value: scopes.filter((s) => s.active).length, icon: CheckCircle2, cls: 'bg-emerald-50 border-emerald-100 text-emerald-600' },
              { label: 'Inactive', value: scopes.filter((s) => !s.active).length, icon: PauseCircle, cls: 'bg-amber-50 border-amber-100 text-amber-600' },
              { label: 'Recently Added', value: 0, icon: Plus, cls: 'bg-purple-50 border-purple-100 text-purple-600' },
            ].map((k) => {
              const Icon = k.icon;
              return (
                <div key={k.label} className={`rounded-2xl p-3.5 border flex items-center gap-3 ${k.cls}`}>
                  <div className="w-9 h-9 rounded-xl bg-white/80 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-lg font-extrabold text-slate-900">{k.value}</p>
                    <p className="text-[11px] font-semibold text-slate-600">{k.label}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
              <h2 className="text-base font-extrabold text-slate-900">
                Scope Master ({scopes.length})
              </h2>
              <input
                type="text"
                value={scopeSearch}
                onChange={(e) => setScopeSearch(e.target.value)}
                placeholder="Search scope (e.g. Labour Only, Turnkey...)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[540px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                      <th className="py-2">Scope Name</th>
                      <th>Code</th>
                      <th>Description / Inclusions</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {scopes
                      .filter((s) => s.name.toLowerCase().includes(scopeSearch.toLowerCase()))
                      .map((s) => (
                        <tr key={s.id}>
                          <td className="py-2.5 font-bold text-slate-900">{s.name}</td>
                          <td className="font-mono text-slate-600">{s.code}</td>
                          <td className="text-slate-600">{s.description}</td>
                          <td>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                s.active ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {s.active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="flex items-center gap-1.5 py-2">
                            <button
                              type="button"
                              onClick={() => { setScopeForm(s); setScopeModalOpen(true); }}
                              className="p-1.5 rounded-lg bg-blue-50 text-[#2563EB]"
                              title="Edit Scope"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setScopes((prev) => prev.filter((x) => x.id !== s.id))}
                              className="p-1.5 rounded-lg bg-red-50 text-red-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            <form
              onSubmit={handleSaveScope}
              className="lg:col-span-4 bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3 h-fit"
            >
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <ClipboardCheck className="w-4 h-4 text-[#2563EB]" /> Add / Edit Scope
              </h3>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Scope Name *</label>
                <input
                  type="text"
                  required
                  value={scopeForm.name}
                  onChange={(e) => setScopeForm({ ...scopeForm, name: e.target.value })}
                  placeholder="e.g. Labour Only"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Scope Code *</label>
                <input
                  type="text"
                  required
                  value={scopeForm.code}
                  onChange={(e) => setScopeForm({ ...scopeForm, code: e.target.value })}
                  placeholder="e.g. LAB"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Description / Inclusions
                </label>
                <textarea
                  rows={3}
                  value={scopeForm.description}
                  onChange={(e) => setScopeForm({ ...scopeForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold"
              >
                Save Scope
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 5: L1 BASE RATES (image copy 64.png & 70.png) */}
      {/* ============================================================ */}
      {activeTab === 'l1_rates' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total Rate Items', value: rateItems.length, icon: Layers, cls: 'bg-blue-50 border-blue-100 text-[#2563EB]' },
              { label: 'Active Rates', value: rateItems.filter((r) => r.active).length, icon: CheckCircle2, cls: 'bg-emerald-50 border-emerald-100 text-emerald-600' },
              { label: 'Inactive Rates', value: rateItems.filter((r) => !r.active).length, icon: PauseCircle, cls: 'bg-amber-50 border-amber-100 text-amber-600' },
              { label: 'Total L1 Rate Value', value: '₹18,76,400', icon: TrendingUp, cls: 'bg-rose-50 border-rose-100 text-rose-600' },
            ].map((k) => {
              const Icon = k.icon;
              return (
                <div key={k.label} className={`rounded-2xl p-3.5 border flex items-center gap-3 ${k.cls}`}>
                  <div className="w-9 h-9 rounded-xl bg-white/80 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-lg font-extrabold text-slate-900">{k.value}</p>
                    <p className="text-[11px] font-semibold text-slate-600">{k.label}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
              <h2 className="text-base font-extrabold text-slate-900">
                L1 Base Rate Management (Auto +10% Max Cap)
              </h2>
              <div className="overflow-x-auto max-h-[460px]">
                <table className="w-full text-left text-xs min-w-[580px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                      <th className="py-2">Item / Service Name</th>
                      <th>Unit</th>
                      <th>Scope</th>
                      <th>L1 Base (₹)</th>
                      <th>Max (+10%)</th>
                      <th>Edit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rateItems.slice(0, 24).map((item) => (
                      <tr
                        key={item.id}
                        onClick={() => {
                          setL1SelectedItemId(item.id);
                          setL1RateDraft(item.l1Rate);
                          setL1UnitDraft(item.unit);
                          setL1ScopeDraft(item.scope);
                        }}
                        className={`cursor-pointer ${
                          l1SelectedItemId === item.id ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-2.5 font-bold text-slate-900">{item.name}</td>
                        <td>{item.unit}</td>
                        <td>
                          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${scopeBadgeClass(item.scope)}`}>
                            {item.scope}
                          </span>
                        </td>
                        <td className="font-bold">₹{item.l1Rate.toLocaleString('en-IN')}</td>
                        <td className="font-extrabold text-emerald-700">
                          ₹{item.maxRate.toLocaleString('en-IN')}
                        </td>
                        <td>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingRateItem({ ...item });
                              }}
                              className="p-1.5 rounded-lg bg-blue-50 text-[#2563EB]"
                              title="Edit L1 Rate"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setRateItems((prev) => prev.filter((x) => x.id !== item.id));
                                onShowToast(`Deleted ${item.name}`);
                              }}
                              className="p-1.5 rounded-lg bg-red-50 text-red-600"
                              title="Delete Rate Item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <form
              onSubmit={handleSaveL1Rate}
              className="lg:col-span-4 bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3 h-fit"
            >
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <IndianRupee className="w-4 h-4 text-[#2563EB]" /> Add / Edit L1 Base Rate
              </h3>
              <p className="text-xs font-semibold text-[#2563EB]">
                {rateItems.find((i) => i.id === l1SelectedItemId)?.name}
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    L1 Base Rate (₹)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={l1RateDraft}
                    onChange={(e) => setL1RateDraft(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                  />
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                  <p className="text-[10px] font-bold text-emerald-700">Max Rate (L1 + 10%)</p>
                  <p className="text-base font-extrabold text-emerald-900">
                    ₹{(l1RateDraft * 1.1).toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Test Partner Submitted Rate (₹)
                </label>
                <input
                  type="number"
                  value={testPartnerRate}
                  onChange={(e) => setTestPartnerRate(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                />
                {testPartnerRate <= l1RateDraft * 1.1 ? (
                  <p className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Rate within permissible limit
                  </p>
                ) : (
                  <p className="text-[11px] font-bold text-red-600 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Exceeds +10% cap — blocked
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold"
              >
                Save L1 Rate
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 6: LOCATION-WISE RATES (image copy 65.png) */}
      {/* ============================================================ */}
      {activeTab === 'location_rates' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {[
              { label: 'States', value: '12', icon: Globe, cls: 'bg-blue-50 border-blue-100 text-[#2563EB]' },
              { label: 'Districts', value: '56', icon: Building2, cls: 'bg-purple-50 border-purple-100 text-purple-600' },
              { label: 'Cities', value: '124', icon: MapPin, cls: 'bg-emerald-50 border-emerald-100 text-emerald-600' },
              { label: 'PIN Codes', value: '386', icon: MapPin, cls: 'bg-amber-50 border-amber-100 text-amber-600' },
              { label: 'Location Rates', value: String(locationRates.length), icon: Layers, cls: 'bg-rose-50 border-rose-100 text-rose-600' },
            ].map((k) => {
              const Icon = k.icon;
              return (
                <div key={k.label} className={`rounded-2xl p-3 border flex items-center gap-2.5 ${k.cls}`}>
                  <div className="w-8 h-8 rounded-xl bg-white/80 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-base font-extrabold text-slate-900">{k.value}</p>
                    <p className="text-[11px] font-semibold text-slate-600">{k.label}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
              <h2 className="text-base font-extrabold text-slate-900">
                Location-wise Rate Management ({locationRates.length})
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[600px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                      <th className="py-2">Location (State / City / PIN)</th>
                      <th>Item</th>
                      <th>Unit</th>
                      <th>L1 Base (₹)</th>
                      <th>Max (+10%)</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {locationRates.map((loc) => (
                      <tr key={loc.id}>
                        <td className="py-2.5 font-bold text-slate-900 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                          <span>{loc.state} / {loc.city} ({loc.pinCode})</span>
                        </td>
                        <td>{loc.itemName}</td>
                        <td>{loc.unit}</td>
                        <td className="font-bold">₹{loc.l1Rate}</td>
                        <td className="font-extrabold text-emerald-700">₹{loc.maxRate}</td>
                        <td>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingLocRate({ ...loc })}
                              className="p-1.5 rounded-lg bg-blue-50 text-[#2563EB]"
                              title="Edit Location Rate"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setLocationRates((prev) => prev.filter((x) => x.id !== loc.id))
                              }
                              className="p-1.5 rounded-lg bg-red-50 text-red-600"
                              title="Delete Location Rate"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <form
              onSubmit={handleSaveLocationRate}
              className="lg:col-span-4 bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3 h-fit"
            >
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#2563EB]" /> Add / Edit Location Rate
              </h3>
              <input
                type="text"
                value={locForm.state}
                onChange={(e) => setLocForm({ ...locForm, state: e.target.value })}
                placeholder="State"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={locForm.city}
                  onChange={(e) => setLocForm({ ...locForm, city: e.target.value })}
                  placeholder="City / Area"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  value={locForm.pinCode}
                  onChange={(e) => setLocForm({ ...locForm, pinCode: e.target.value })}
                  placeholder="PIN Code"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Local L1 Rate (₹)
                </label>
                <input
                  type="number"
                  value={locForm.l1Rate}
                  onChange={(e) => setLocForm({ ...locForm, l1Rate: Number(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                />
                <p className="text-[11px] text-emerald-700 font-bold mt-1">
                  Max Cap (+10%): ₹{(locForm.l1Rate * 1.1).toFixed(2)}
                </p>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold"
              >
                Save Location Rate
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 7: RATE CARD APPROVALS (image copy 66.png) */}
      {/* ============================================================ */}
      {activeTab === 'approvals' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {[
              { label: 'Total Submissions', value: submissions.length, icon: ListChecks, cls: 'bg-blue-50 border-blue-100 text-[#2563EB]' },
              { label: 'Approved', value: submissions.filter((s) => s.status === 'Approved').length, icon: CheckCircle2, cls: 'bg-emerald-50 border-emerald-100 text-emerald-600' },
              { label: 'Pending', value: submissions.filter((s) => s.status === 'Pending').length, icon: Clock, cls: 'bg-amber-50 border-amber-100 text-amber-600' },
              { label: 'Rejected', value: submissions.filter((s) => s.status === 'Rejected').length, icon: XCircle, cls: 'bg-rose-50 border-rose-100 text-rose-600' },
              { label: 'Revision Requested', value: submissions.filter((s) => s.status === 'Revision').length, icon: RotateCcw, cls: 'bg-purple-50 border-purple-100 text-purple-600' },
            ].map((k) => {
              const Icon = k.icon;
              return (
                <div key={k.label} className={`rounded-2xl p-3 border flex items-center gap-2.5 ${k.cls}`}>
                  <div className="w-8 h-8 rounded-xl bg-white/80 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-base font-extrabold text-slate-900">{k.value}</p>
                    <p className="text-[11px] font-semibold text-slate-600">{k.label}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
              <h2 className="text-base font-extrabold text-slate-900">
                Rate Card Approvals ({submissions.length})
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[540px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                      <th className="py-2">Rate Card ID</th>
                      <th>Submitted By</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {submissions.map((s) => {
                      const catMatch = categories.find((c) => c.name === s.categoryName);
                      return (
                        <tr
                          key={s.id}
                          onClick={() => setSelectedSubmissionId(s.id)}
                          className={`cursor-pointer ${
                            selectedSubmissionId === s.id ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="py-2.5 font-extrabold text-[#2563EB]">{s.id}</td>
                          <td className="font-bold text-slate-900">{s.submittedBy}</td>
                          <td>
                            <span className="inline-flex items-center gap-1.5">
                              {catMatch && (
                                <img src={catMatch.image} alt={catMatch.name} className="w-5 h-5 rounded-md object-cover" />
                              )}
                              <span>{s.categoryName}</span>
                            </span>
                          </td>
                          <td>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                s.status === 'Approved'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : s.status === 'Rejected'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {s.status}
                            </span>
                          </td>
                          <td className="py-2">
                            <Eye className="w-4 h-4 text-[#2563EB]" />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {selectedSubmission && (
              <div className="lg:col-span-5 bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      {selectedSubmission.submittedBy}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {selectedSubmission.id} · {selectedSubmission.categoryName} · {selectedSubmission.planName}
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                    {selectedSubmission.status}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 text-[10px]">
                        <th className="py-1.5">Item</th>
                        <th>Cap</th>
                        <th>Partner</th>
                        <th>Check</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedSubmission.items.map((it) => {
                        const overCap = it.partnerRate > it.maxRate;
                        return (
                          <tr key={it.name}>
                            <td className="py-2 font-semibold text-slate-800">{it.name}</td>
                            <td>₹{it.maxRate}</td>
                            <td className={`font-bold ${overCap ? 'text-red-600' : 'text-slate-900'}`}>
                              ₹{it.partnerRate}
                            </td>
                            <td>
                              {overCap ? (
                                <span className="text-[10px] font-bold text-red-600">Exceeds Cap</span>
                              ) : (
                                <span className="text-[10px] font-bold text-emerald-700">OK</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => handleSubmissionAction(selectedSubmission.id, 'Approved')}
                    className="py-2 rounded-xl bg-[#10B981] text-white text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubmissionAction(selectedSubmission.id, 'Rejected')}
                    className="py-2 rounded-xl bg-[#EF4444] text-white text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubmissionAction(selectedSubmission.id, 'Revision')}
                    className="py-2 rounded-xl bg-[#7C3AED] text-white text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Revise
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 8: SERVICE PROVIDERS (image copy 67.png) */}
      {/* ============================================================ */}
      {activeTab === 'providers' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {[
              { label: 'Total Providers', value: '328', icon: Users, cls: 'bg-blue-50 border-blue-100 text-[#2563EB]' },
              { label: 'Approved', value: '289', icon: CheckCircle2, cls: 'bg-emerald-50 border-emerald-100 text-emerald-600' },
              { label: 'Pending', value: '24', icon: Clock, cls: 'bg-amber-50 border-amber-100 text-amber-600' },
              { label: 'Rejected', value: '10', icon: XCircle, cls: 'bg-rose-50 border-rose-100 text-rose-600' },
              { label: 'Inactive', value: '5', icon: PauseCircle, cls: 'bg-purple-50 border-purple-100 text-purple-600' },
            ].map((k) => {
              const Icon = k.icon;
              return (
                <div key={k.label} className={`rounded-2xl p-3 border flex items-center gap-2.5 ${k.cls}`}>
                  <div className="w-8 h-8 rounded-xl bg-white/80 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-base font-extrabold text-slate-900">{k.value}</p>
                    <p className="text-[11px] font-semibold text-slate-600">{k.label}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs overflow-x-auto">
              <h2 className="text-base font-extrabold text-slate-900 mb-3">
                Service Provider Management ({providers.length})
              </h2>
              <table className="w-full text-left text-xs min-w-[580px]">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                    <th className="py-2">Provider / Business</th>
                    <th>Category</th>
                    <th>Location</th>
                    <th>Contact</th>
                    <th>Verification</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {providers.map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => setSelectedProviderId(p.id)}
                      className={`cursor-pointer ${
                        selectedProviderId === p.id ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2.5">
                        <div className="flex items-center gap-2.5">
                          <img src={p.avatar} alt={p.name} className="w-8 h-8 rounded-lg object-cover border border-slate-200" />
                          <span className="font-bold text-slate-900">{p.name}</span>
                        </div>
                      </td>
                      <td>
                        <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[10px] font-bold">
                          {p.category}
                        </span>
                      </td>
                      <td>{p.city}</td>
                      <td>
                        <span className="inline-flex items-center gap-1 text-slate-700">
                          <Phone className="w-3 h-3 text-[#2563EB]" /> {p.phone}
                        </span>
                      </td>
                      <td>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3" /> Verified
                        </span>
                      </td>
                      <td>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            p.status === 'Approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {selectedProvider && (
              <div className="lg:col-span-4 bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3 h-fit">
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-[#2563EB]" /> Service Provider Details
                </h3>
                <div className="flex items-center gap-3">
                  <img src={selectedProvider.avatar} alt={selectedProvider.name} className="w-12 h-12 rounded-2xl object-cover border border-slate-200" />
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{selectedProvider.name}</p>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      {selectedProvider.status}
                    </span>
                  </div>
                </div>
                <div className="text-xs text-slate-600 space-y-1.5 pt-1">
                  <p className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-[#2563EB]" /> {selectedProvider.phone}</span>
                    <MessageCircle className="w-4 h-4 text-[#10B981]" />
                  </p>
                  <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-slate-400" /> {selectedProvider.email}</p>
                  <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-slate-400" /> {selectedProvider.city}</p>
                  <p className="text-[11px] font-semibold">GST: {selectedProvider.gst}</p>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1 text-[11px] text-emerald-900 font-semibold">
                  <p className="font-extrabold flex items-center gap-1 text-emerald-800">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verification Status
                  </p>
                  <p>✓ KYC / Aadhaar</p>
                  <p>✓ PAN / GST</p>
                  <p>✓ Business Proof</p>
                  <p>✓ Address Proof</p>
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setProviders((prev) =>
                        prev.map((x) => (x.id === selectedProvider.id ? { ...x, status: 'Approved' } : x))
                      );
                      onShowToast(`Approved ${selectedProvider.name}`);
                    }}
                    className="flex-1 py-2 rounded-xl bg-[#10B981] text-white text-xs font-bold"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProviders((prev) =>
                        prev.map((x) => (x.id === selectedProvider.id ? { ...x, status: 'Suspended' } : x))
                      );
                      onShowToast(`Suspended ${selectedProvider.name}`);
                    }}
                    className="flex-1 py-2 rounded-xl bg-[#EF4444] text-white text-xs font-bold"
                  >
                    Suspend
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 9: MATERIAL SUPPLIERS (image copy 68.png) */}
      {/* ============================================================ */}
      {activeTab === 'suppliers' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {[
              { label: 'Total Suppliers', value: '186', icon: Users, cls: 'bg-blue-50 border-blue-100 text-[#2563EB]' },
              { label: 'Approved', value: '154', icon: CheckCircle2, cls: 'bg-emerald-50 border-emerald-100 text-emerald-600' },
              { label: 'Pending', value: '12', icon: Clock, cls: 'bg-amber-50 border-amber-100 text-amber-600' },
              { label: 'Rejected', value: '8', icon: XCircle, cls: 'bg-rose-50 border-rose-100 text-rose-600' },
              { label: 'Inactive', value: '12', icon: PauseCircle, cls: 'bg-purple-50 border-purple-100 text-purple-600' },
            ].map((k) => {
              const Icon = k.icon;
              return (
                <div key={k.label} className={`rounded-2xl p-3 border flex items-center gap-2.5 ${k.cls}`}>
                  <div className="w-8 h-8 rounded-xl bg-white/80 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-base font-extrabold text-slate-900">{k.value}</p>
                    <p className="text-[11px] font-semibold text-slate-600">{k.label}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs overflow-x-auto">
              <h2 className="text-base font-extrabold text-slate-900 mb-3">
                Material Supplier Management ({suppliers.length})
              </h2>
              <table className="w-full text-left text-xs min-w-[580px]">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                    <th className="py-2">Supplier / Business</th>
                    <th>Materials</th>
                    <th>Location</th>
                    <th>Rating</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {suppliers.map((s) => (
                    <tr
                      key={s.id}
                      onClick={() => setSelectedSupplierId(s.id)}
                      className={`cursor-pointer ${
                        selectedSupplierId === s.id ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2.5">
                        <div className="flex items-center gap-2.5">
                          <img src={s.thumb} alt={s.name} className="w-8 h-8 rounded-lg object-cover border border-slate-200" />
                          <span className="font-bold text-slate-900">{s.name}</span>
                        </div>
                      </td>
                      <td>
                        <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                          {s.catBadge}
                        </span>
                      </td>
                      <td>{s.city}</td>
                      <td>
                        <span className="inline-flex items-center gap-1 font-bold text-slate-800">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> {s.rating}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            s.status === 'Approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {selectedSupplier && (
              <div className="lg:col-span-4 bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3 h-fit">
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-[#2563EB]" /> Supplier Details
                </h3>
                <div className="flex items-center gap-3">
                  <img src={selectedSupplier.thumb} alt={selectedSupplier.name} className="w-12 h-12 rounded-2xl object-cover border border-slate-200" />
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{selectedSupplier.name}</p>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      {selectedSupplier.status}
                    </span>
                  </div>
                </div>
                <div className="text-xs text-slate-600 space-y-1.5">
                  <p className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-[#2563EB]" /> {selectedSupplier.phone}</span>
                    <MessageCircle className="w-4 h-4 text-[#10B981]" />
                  </p>
                  <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-slate-400" /> {selectedSupplier.email}</p>
                  <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-slate-400" /> {selectedSupplier.city}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedSupplier.categories.map((c) => (
                    <span key={c} className="px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-[10px] font-bold">
                      {c}
                    </span>
                  ))}
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-[11px] font-semibold space-y-1">
                  <p className="font-extrabold text-slate-800">Documents (Verified)</p>
                  <p>✓ GST: {selectedSupplier.gst}</p>
                  <p>✓ Business Registration</p>
                  <p>✓ Address Proof</p>
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSuppliers((prev) =>
                        prev.map((x) => (x.id === selectedSupplier.id ? { ...x, status: 'Approved' } : x))
                      );
                      onShowToast(`Approved supplier ${selectedSupplier.name}`);
                    }}
                    className="flex-1 py-2 rounded-xl bg-[#10B981] text-white text-xs font-bold"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSuppliers((prev) =>
                        prev.map((x) => (x.id === selectedSupplier.id ? { ...x, status: 'Suspended' } : x))
                      );
                      onShowToast(`Suspended supplier ${selectedSupplier.name}`);
                    }}
                    className="flex-1 py-2 rounded-xl bg-[#EF4444] text-white text-xs font-bold"
                  >
                    Suspend
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Rate Item Popup Modal */}
      {editingRateItem && (
        <div className="fixed inset-0 z-[80] bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const updated: UniversalRateItem = {
                ...editingRateItem,
                maxRate: Number((editingRateItem.l1Rate * (1 + capPct / 100)).toFixed(2)),
              };
              setRateItems((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
              setEditingRateItem(null);
              onShowToast(`Updated ${updated.code} "${updated.name}" (${formatINR2(updated.l1Rate)})`);
            }}
            className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Edit Rate Item ({editingRateItem.code})</h3>
              <button type="button" onClick={() => setEditingRateItem(null)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <input
              type="text"
              required
              value={editingRateItem.name}
              onChange={(e) => setEditingRateItem({ ...editingRateItem, name: e.target.value })}
              placeholder="Item Name"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={editingRateItem.hsnSac}
                onChange={(e) => setEditingRateItem({ ...editingRateItem, hsnSac: e.target.value })}
                placeholder="HSN/SAC"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                type="number"
                value={editingRateItem.gstPct}
                onChange={(e) => setEditingRateItem({ ...editingRateItem, gstPct: Number(e.target.value) || 0 })}
                placeholder="GST %"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                type="number"
                step="0.5"
                value={editingRateItem.l1Rate}
                onChange={(e) => setEditingRateItem({ ...editingRateItem, l1Rate: Number(e.target.value) || 0 })}
                placeholder="L1 Rate"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={editingRateItem.unit}
                onChange={(e) => setEditingRateItem({ ...editingRateItem, unit: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                {units.map((u) => (
                  <option key={u.id} value={u.name}>{u.name}</option>
                ))}
              </select>
              <select
                value={editingRateItem.scope}
                onChange={(e) => setEditingRateItem({ ...editingRateItem, scope: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                {scopes.map((s) => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="w-full py-3 rounded-xl bg-[#2563EB] text-white font-bold text-sm">
              Save Changes
            </button>
          </form>
        </div>
      )}

      {/* Edit Category Popup Modal */}
      {editingCategory && (
        <div className="fixed inset-0 z-[80] bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setCategories((prev) => prev.map((c) => (c.id === editingCategory.id ? editingCategory : c)));
              setEditingCategory(null);
              onShowToast(`Updated category "${editingCategory.name}"`);
            }}
            className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Edit Category</h3>
              <button type="button" onClick={() => setEditingCategory(null)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <input
              type="text"
              required
              value={editingCategory.name}
              onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold"
            />
            <textarea
              rows={2}
              value={editingCategory.description}
              onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
            <button type="submit" className="w-full py-3 rounded-xl bg-[#2563EB] text-white font-bold text-sm">
              Save Category
            </button>
          </form>
        </div>
      )}

      {/* Edit Location Rate Popup Modal */}
      {editingLocRate && (
        <div className="fixed inset-0 z-[80] bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const updated: LocationRateItem = {
                ...editingLocRate,
                maxRate: Number((editingLocRate.l1Rate * (1 + capPct / 100)).toFixed(2)),
              };
              setLocationRates((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
              setEditingLocRate(null);
              onShowToast(`Updated location rate for ${updated.city}`);
            }}
            className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Edit Location Rate</h3>
              <button type="button" onClick={() => setEditingLocRate(null)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <input
              type="text"
              value={editingLocRate.city}
              onChange={(e) => setEditingLocRate({ ...editingLocRate, city: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
            />
            <input
              type="text"
              value={editingLocRate.pinCode}
              onChange={(e) => setEditingLocRate({ ...editingLocRate, pinCode: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <input
              type="number"
              value={editingLocRate.l1Rate}
              onChange={(e) => setEditingLocRate({ ...editingLocRate, l1Rate: Number(e.target.value) || 0 })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white font-bold text-xs">
              Save Location Rate
            </button>
          </form>
        </div>
      )}

      {/* Edit Unit Popup Modal */}
      {unitModalOpen && (
        <div className="fixed inset-0 z-[80] bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              handleSaveUnit(e);
              setUnitModalOpen(false);
            }}
            className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Edit Measurement Unit</h3>
              <button type="button" onClick={() => setUnitModalOpen(false)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <input
              type="text"
              required
              value={unitForm.name}
              onChange={(e) => setUnitForm({ ...unitForm, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
            />
            <input
              type="text"
              required
              value={unitForm.code}
              onChange={(e) => setUnitForm({ ...unitForm, code: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white font-bold text-xs">
              Save Unit
            </button>
          </form>
        </div>
      )}

      {/* Edit Scope Popup Modal */}
      {scopeModalOpen && (
        <div className="fixed inset-0 z-[80] bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              handleSaveScope(e);
              setScopeModalOpen(false);
            }}
            className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Edit Scope Master</h3>
              <button type="button" onClick={() => setScopeModalOpen(false)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <input
              type="text"
              required
              value={scopeForm.name}
              onChange={(e) => setScopeForm({ ...scopeForm, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
            />
            <input
              type="text"
              required
              value={scopeForm.code}
              onChange={(e) => setScopeForm({ ...scopeForm, code: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <textarea
              rows={2}
              value={scopeForm.description}
              onChange={(e) => setScopeForm({ ...scopeForm, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white font-bold text-xs">
              Save Scope
            </button>
          </form>
        </div>
      )}

      {/* Modals */}
      {catModalOpen && (
        <div className="fixed inset-0 z-[80] bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateCategory}
            className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Create New Category</h3>
              <button type="button" onClick={() => setCatModalOpen(false)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <input
              type="text"
              required
              value={newCatForm.name}
              onChange={(e) => setNewCatForm({ ...newCatForm, name: e.target.value })}
              placeholder="Category Name *"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <select
              value={newCatForm.type}
              onChange={(e) => setNewCatForm({ ...newCatForm, type: e.target.value as any })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="Service">Service Provider Category</option>
              <option value="Supplier">Material Supplier Category</option>
              <option value="Both">Both Service &amp; Supplier</option>
            </select>
            <textarea
              rows={2}
              value={newCatForm.description}
              onChange={(e) => setNewCatForm({ ...newCatForm, description: e.target.value })}
              placeholder="Short description"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#2563EB] text-white font-bold text-sm"
            >
              Create Category
            </button>
          </form>
        </div>
      )}

      {itemModalOpen && (
        <div className="fixed inset-0 z-[80] bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateRateItem}
            className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Create Rate Item</h3>
              <button type="button" onClick={() => setItemModalOpen(false)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <select
              value={newItemForm.categoryId}
              onChange={(e) => setNewItemForm({ ...newItemForm, categoryId: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={newItemForm.name}
              onChange={(e) => setNewItemForm({ ...newItemForm, name: e.target.value })}
              placeholder="Service / Material Item Name *"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={newItemForm.unit}
                onChange={(e) => setNewItemForm({ ...newItemForm, unit: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                {units.map((u) => (
                  <option key={u.id} value={u.name}>
                    {u.name}
                  </option>
                ))}
              </select>
              <select
                value={newItemForm.scope}
                onChange={(e) => setNewItemForm({ ...newItemForm, scope: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                {scopes.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="number"
                value={newItemForm.l1Rate}
                onChange={(e) => setNewItemForm({ ...newItemForm, l1Rate: Number(e.target.value) })}
                placeholder="L1 Base Rate (₹)"
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
              />
              <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center">
                Max: ₹{(Number(newItemForm.l1Rate || 0) * 1.1).toFixed(2)}
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#2563EB] text-white font-bold text-sm"
            >
              Add Rate Item
            </button>
          </form>
        </div>
      )}

    </div>
  );
};
