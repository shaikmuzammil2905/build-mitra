import React, { useState } from 'react';
import { ArrowLeftRight, CheckSquare, Compass, Wrench } from 'lucide-react';

export default function UtilitiesPage() {
  // 1. Land Area Converter
  const [sqFt, setSqFt] = useState<number>(1200);

  // 2. Steel Weight Calculator (d^2 / 162 * length)
  const [barDia, setBarDia] = useState<number>(12);
  const [barLen, setBarLen] = useState<number>(12);
  const [barCount, setBarCount] = useState<number>(10);

  // 3. Site Handover Checklist
  const [checks, setChecks] = useState<Record<string, boolean>>({
    boundary: true,
    soil: false,
    water: true,
    vastu: false,
    eb: false,
  });

  const steelWeightKg = Number((((barDia * barDia) / 162) * barLen * barCount).toFixed(2));

  return (
    <div className="min-h-screen bg-[#F3F5F9] pb-24">
      <div className="max-w-5xl mx-auto px-4 pt-5 space-y-5">
        <div className="bg-gradient-to-r from-[#1E3A8A] to-[#0E7C86] text-white rounded-3xl p-5 sm:p-6 shadow-md">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold">
            <Wrench className="w-3.5 h-3.5 text-amber-300" />
            Site Engineering &amp; Real Estate Utilities
          </span>
          <h1 className="text-2xl font-extrabold mt-1.5">Construction Utilities</h1>
          <p className="text-xs text-blue-100 mt-0.5">
            Instant Land Area Converter, Steel Bar Weight (d²/162), Vastu Reference &amp; Site Readiness Checklist.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Land Area Converter */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-[#2563EB]" />
              <span>Land Area Unit Converter</span>
            </h2>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Enter Area (Sq. ft.)</label>
              <input
                type="number"
                value={sqFt}
                onChange={(e) => setSqFt(Number(e.target.value) || 0)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-slate-500">Square Yards (Gaj)</p>
                <p className="text-base font-extrabold text-slate-900">{(sqFt / 9).toFixed(2)} sq.yd</p>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-slate-500">Square Metres</p>
                <p className="text-base font-extrabold text-slate-900">{(sqFt * 0.092903).toFixed(2)} sq.m</p>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-slate-500">Guntas</p>
                <p className="text-base font-extrabold text-slate-900">{(sqFt / 1089).toFixed(3)} Guntas</p>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-slate-500">Acres</p>
                <p className="text-base font-extrabold text-slate-900">{(sqFt / 43560).toFixed(4)} Acres</p>
              </div>
            </div>
          </div>

          {/* TMT Steel Weight Calculator */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Compass className="w-4 h-4 text-emerald-600" />
              <span>TMT Steel Weight Utility (d² / 162)</span>
            </h2>
            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Dia (mm)</label>
                <select
                  value={barDia}
                  onChange={(e) => setBarDia(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white font-bold"
                >
                  {[8, 10, 12, 16, 20, 25, 32].map((d) => (
                    <option key={d} value={d}>{d} mm</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Length (m)</label>
                <input
                  type="number"
                  value={barLen}
                  onChange={(e) => setBarLen(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-200 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Bars</label>
                <input
                  type="number"
                  value={barCount}
                  onChange={(e) => setBarCount(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-200 font-bold"
                />
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-900">Total Steel Weight</span>
              <span className="text-xl font-extrabold text-emerald-800">{steelWeightKg} kg</span>
            </div>
          </div>
        </div>

        {/* Site Readiness Checklist */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-[#2563EB]" />
            <span>Pre-Construction Site Readiness Checklist</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {[
              { key: 'boundary', label: 'Site Boundary Pegging & Survey Verified' },
              { key: 'soil', label: 'Geotechnical Soil Bearing Capacity (SBC) Test' },
              { key: 'water', label: 'Borewell / Curing Water Connection Ready' },
              { key: 'vastu', label: 'North / East Orientation & Setbacks Checked' },
              { key: 'eb', label: 'Temporary Construction Power Meter Approved' },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200 font-semibold text-slate-800 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={Boolean(checks[item.key])}
                  onChange={() => setChecks((p) => ({ ...p, [item.key]: !p[item.key] }))}
                  className="w-4 h-4 rounded text-[#2563EB]"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
