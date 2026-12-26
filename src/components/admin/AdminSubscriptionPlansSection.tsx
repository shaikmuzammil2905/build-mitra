import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Crown,
  Layers,
  Plus,
  RotateCcw,
  Trash2,
  Truck,
  Edit3,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  CategorySubscriptionPlan,
  INITIAL_CATEGORY_SUBSCRIPTION_PLANS,
} from '../../data/rateCardMasterData';

interface Props {
  onShowToast: (msg: string) => void;
}

export const AdminSubscriptionPlansSection: React.FC<Props> = ({ onShowToast }) => {
  const [subPlans, setSubPlans] = useState<CategorySubscriptionPlan[]>(
    INITIAL_CATEGORY_SUBSCRIPTION_PLANS
  );
  const [planFilterType, setPlanFilterType] = useState<
    'All' | 'Service Provider' | 'Material Supplier'
  >('All');
  const [selectedPlanId, setSelectedPlanId] = useState<string>('SP-3');
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<CategorySubscriptionPlan | null>(null);
  const [newPlanForm, setNewPlanForm] = useState({
    name: '',
    planType: 'Service Provider' as CategorySubscriptionPlan['planType'],
    duration: '12 Months',
    price: 2999,
  });

  const selectedPlan = subPlans.find((p) => p.id === selectedPlanId) || subPlans[0];

  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlanForm.name.trim()) return;
    const created: CategorySubscriptionPlan = {
      id: `SP-${Date.now()}`,
      name: newPlanForm.name.trim(),
      planType: newPlanForm.planType,
      duration: newPlanForm.duration,
      price: Number(newPlanForm.price) || 999,
      features: [
        'Business Listing',
        'Category Tags',
        'Call & WhatsApp Leads',
        'Location Coverage',
      ],
      subscribers: 0,
      status: 'Active',
    };
    setSubPlans((prev) => [...prev, created]);
    setPlanModalOpen(false);
    setNewPlanForm({
      name: '',
      planType: 'Service Provider',
      duration: '12 Months',
      price: 2999,
    });
    onShowToast(`Subscription plan "${created.name}" created.`);
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-4">
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Subscription Plans &amp; Billing
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Dedicated billing &amp; subscription plans for Service Providers, Material Suppliers, and Customers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPlanModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Plan</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {[
            { label: 'Total Subscriptions', value: '1,248', icon: Users, cls: 'bg-blue-50 border-blue-100 text-[#2563EB]' },
            { label: 'Active', value: '1,086', icon: CheckCircle2, cls: 'bg-emerald-50 border-emerald-100 text-emerald-600' },
            { label: 'Expiring Soon', value: '112', icon: Clock, cls: 'bg-amber-50 border-amber-100 text-amber-600' },
            { label: 'Expired', value: '50', icon: XCircle, cls: 'bg-rose-50 border-rose-100 text-rose-600' },
            { label: 'Renewals (Month)', value: '356', icon: RotateCcw, cls: 'bg-purple-50 border-purple-100 text-purple-600' },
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
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(['Service Provider', 'Material Supplier', 'All'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setPlanFilterType(t)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                  planFilterType === t
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {t === 'Service Provider' && <Users className="w-3.5 h-3.5" />}
                {t === 'Material Supplier' && <Truck className="w-3.5 h-3.5" />}
                {t === 'All' && <Layers className="w-3.5 h-3.5" />}
                <span>{t === 'All' ? 'All Plans' : `${t} Plans`}</span>
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[540px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                  <th className="py-2">Plan Name</th>
                  <th>Plan Type</th>
                  <th>Duration</th>
                  <th>Price (₹)</th>
                  <th>Subscribers</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subPlans
                  .filter((p) => planFilterType === 'All' || p.planType.includes(planFilterType))
                  .map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => setSelectedPlanId(p.id)}
                      className={`cursor-pointer ${
                        selectedPlanId === p.id ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2.5 font-bold text-slate-900">{p.name}</td>
                      <td>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            p.planType.includes('Supplier') && !p.planType.includes('Both')
                              ? 'bg-purple-50 text-purple-700'
                              : p.planType.includes('Both')
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-blue-50 text-[#2563EB]'
                          }`}
                        >
                          {p.planType}
                        </span>
                      </td>
                      <td>{p.duration}</td>
                      <td className="font-extrabold">₹{p.price.toLocaleString('en-IN')}.00</td>
                      <td>{p.subscribers}</td>
                      <td>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            p.status === 'Active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingPlan({ ...p });
                            }}
                            className="p-1.5 rounded-lg bg-blue-50 text-[#2563EB]"
                            title="Edit Plan"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSubPlans((prev) => prev.filter((x) => x.id !== p.id));
                              onShowToast(`Deleted plan ${p.name}`);
                            }}
                            className="p-1.5 rounded-lg bg-red-50 text-red-600"
                            title="Delete Plan"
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

        {selectedPlan && (
          <div className="lg:col-span-4 bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3 h-fit">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
              <Crown className="w-4 h-4 text-amber-500" /> Plan Details
            </h3>
            <p className="text-base font-extrabold text-[#1E3A8A]">{selectedPlan.name}</p>
            <p className="text-xs text-slate-500">
              {selectedPlan.planType} · {selectedPlan.duration} · ₹
              {selectedPlan.price.toLocaleString('en-IN')}.00
            </p>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {selectedPlan.features.map((f) => (
                <li key={f} className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setSubPlans((prev) =>
                    prev.map((x) =>
                      x.id === selectedPlan.id
                        ? { ...x, status: x.status === 'Active' ? 'Suspended' : 'Active' }
                        : x
                    )
                  );
                  onShowToast(`Toggled status for ${selectedPlan.name}`);
                }}
                className="flex-1 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold"
              >
                {selectedPlan.status === 'Active' ? 'Suspend' : 'Activate'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubPlans((prev) => prev.filter((x) => x.id !== selectedPlan.id));
                  onShowToast(`Deleted plan ${selectedPlan.name}`);
                }}
                className="flex-1 py-2 rounded-xl bg-[#EF4444] text-white text-xs font-bold"
              >
                Delete
              </button>
            </div>
          </div>
        )}
      </div>

      {editingPlan && (
        <div className="fixed inset-0 z-[80] bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubPlans((prev) => prev.map((x) => (x.id === editingPlan.id ? editingPlan : x)));
              setEditingPlan(null);
              onShowToast(`Updated plan "${editingPlan.name}" (₹${editingPlan.price})`);
            }}
            className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Edit Subscription Plan</h3>
              <button type="button" onClick={() => setEditingPlan(null)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <input
              type="text"
              required
              value={editingPlan.name}
              onChange={(e) => setEditingPlan({ ...editingPlan, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={editingPlan.duration}
                onChange={(e) => setEditingPlan({ ...editingPlan, duration: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="number"
                value={editingPlan.price}
                onChange={(e) => setEditingPlan({ ...editingPlan, price: Number(e.target.value) || 0 })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
              />
            </div>
            <button type="submit" className="w-full py-3 rounded-xl bg-[#2563EB] text-white font-bold text-sm">
              Save Plan Changes
            </button>
          </form>
        </div>
      )}

      {planModalOpen && (
        <div className="fixed inset-0 z-[80] bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreatePlan}
            className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Create Subscription Plan</h3>
              <button type="button" onClick={() => setPlanModalOpen(false)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <input
              type="text"
              required
              value={newPlanForm.name}
              onChange={(e) => setNewPlanForm({ ...newPlanForm, name: e.target.value })}
              placeholder="Plan Name (e.g. Pro Plus)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <select
              value={newPlanForm.planType}
              onChange={(e) =>
                setNewPlanForm({ ...newPlanForm, planType: e.target.value as any })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="Service Provider">Service Provider</option>
              <option value="Material Supplier">Material Supplier</option>
              <option value="Both (Provider + Supplier)">Both (Provider + Supplier)</option>
            </select>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={newPlanForm.duration}
                onChange={(e) => setNewPlanForm({ ...newPlanForm, duration: e.target.value })}
                placeholder="Duration (e.g. 12 Months)"
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="number"
                value={newPlanForm.price}
                onChange={(e) =>
                  setNewPlanForm({ ...newPlanForm, price: Number(e.target.value) })
                }
                placeholder="Price (₹)"
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#2563EB] text-white font-bold text-sm"
            >
              Save Plan
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
