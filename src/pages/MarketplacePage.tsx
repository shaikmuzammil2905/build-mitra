import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Filter,
  MessageCircle,
  Package,
  Phone,
  Search,
  ShoppingCart,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import {
  formatINR2,
  generateAll240RateItems,
  INITIAL_UNIVERSAL_CATEGORIES,
} from '../data/rateCardMasterData';

export default function MarketplacePage() {
  const [selectedCat, setSelectedCat] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<{ code: string; name: string; rate: number; unit: string; qty: number }[]>([]);
  const [enquiryToast, setEnquiryToast] = useState('');

  const items = useMemo(() => generateAll240RateItems(0).filter((i) => i.visibleInMarketplace), []);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (selectedCat !== 'ALL' && item.categoryId !== selectedCat) return false;
      if (
        search &&
        !item.name.toLowerCase().includes(search.toLowerCase()) &&
        !item.code.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [items, selectedCat, search]);

  const addToBoqCart = (item: (typeof items)[0]) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.code === item.code);
      if (existing) {
        return prev.map((c) => (c.code === item.code ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { code: item.code, name: item.name, rate: item.l1Rate, unit: item.unit, qty: 1 }];
    });
    setEnquiryToast(`Added ${item.code} – ${item.name} to Procurement BOQ.`);
    setTimeout(() => setEnquiryToast(''), 2500);
  };

  return (
    <div className="min-h-screen bg-[#F3F5F9] pb-24">
      <div className="max-w-6xl mx-auto px-4 pt-5 space-y-5">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1E3A8A] to-[#2563EB] text-white rounded-3xl p-5 sm:p-6 shadow-md flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              Zero Commission • Admin L1 Rate Protected
            </span>
            <h1 className="text-2xl font-extrabold mt-1.5">Marketplace &amp; Vendor Procurement</h1>
            <p className="text-xs text-blue-100 mt-0.5">
              Compare standardized materials &amp; civil services with verified HSN/SAC, GST &amp; L1 base rates.
            </p>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-white/15 backdrop-blur-xs text-xs font-bold flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-amber-300" />
            <span>BOQ Cart: {cart.reduce((s, c) => s + c.qty, 0)} Items</span>
          </div>
        </div>

        {enquiryToast && (
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{enquiryToast}</span>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by item name or code (e.g. PNT0001, Cement)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div className="sm:col-span-7 flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-500 shrink-0" />
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="ALL">All 30 Procurement Categories ({items.length} Items)</option>
              {INITIAL_UNIVERSAL_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Item Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filtered.slice(0, 36).map((item) => {
            const cat = INITIAL_UNIVERSAL_CATEGORIES.find((c) => c.id === item.categoryId);
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#2563EB] font-mono text-[10px] font-bold">
                      {item.code}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500">
                      HSN {item.hsnSac} • GST {item.gstPct}%
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    {cat && (
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                      />
                    )}
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900 leading-snug">
                        {item.name}
                      </h3>
                      <p className="text-[11px] text-slate-500">{cat?.name} • {item.scope}</p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-semibold text-slate-500">Approved L1 Rate</p>
                    <p className="text-base font-extrabold text-[#1E3A8A]">
                      {formatINR2(item.l1Rate)} <span className="text-[11px] font-semibold text-slate-500">/ {item.unit}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <a
                      href={`https://wa.me/917676942386?text=${encodeURIComponent(
                        `Hello BuildMitra, I need a procurement quote for ${item.code} - ${item.name} (${formatINR2(item.l1Rate)}/${item.unit}).`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-xl bg-emerald-50 text-[#10B981] hover:bg-emerald-100"
                      title="WhatsApp Vendor"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => addToBoqCart(item)}
                      className="px-3 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold flex items-center gap-1"
                    >
                      <Package className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
