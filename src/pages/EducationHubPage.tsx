import React, { useState } from 'react';
import { BookOpen, CheckCircle2, FileText, GraduationCap, PlayCircle, ShieldCheck } from 'lucide-react';

const COURSES = [
  {
    id: 'EDU-1',
    title: 'IS 456:2000 & Concrete Mix Design Mastery',
    category: 'Civil Engineering',
    duration: '6 Modules • 4.5 Hrs',
    level: 'Intermediate',
    thumb: '/assets/engineering.jpg',
    summary: 'Learn nominal & design mix ratios, water-cement ratio, slump testing, and RCC curing standards.',
  },
  {
    id: 'EDU-2',
    title: 'BMRDA / DTCP Layout Planning & Bylaw Compliance',
    category: 'Real Estate & Layouts',
    duration: '5 Modules • 3.2 Hrs',
    level: 'Professional',
    thumb: '/assets/floor-plans.jpg',
    summary: 'Master 55% saleable plot subdivision, 30% road network, 10% parks, 5% civic amenities, and DXF prep.',
  },
  {
    id: 'EDU-3',
    title: 'Construction Estimation, BOQ & Bar Bending Schedule',
    category: 'Quantity Surveying',
    duration: '8 Modules • 6 Hrs',
    level: 'Beginner to Pro',
    thumb: '/assets/structural_civil_engineers.jpg',
    summary: 'Complete house quantity take-off: excavation, PCC, footing steel, brickwork, plastering, and painting.',
  },
  {
    id: 'EDU-4',
    title: 'Vastu Shastra for Residential Plots & Villas',
    category: 'Architecture & Vastu',
    duration: '4 Modules • 2.5 Hrs',
    level: 'All Levels',
    thumb: '/assets/admin_hero_villa.jpg',
    summary: 'Plot facing, entrance placement, kitchen/master bedroom zones, and overhead tank positioning.',
  },
];

export default function EducationHubPage() {
  const [selectedCat, setSelectedCat] = useState('All');
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);

  const categories = ['All', 'Civil Engineering', 'Real Estate & Layouts', 'Quantity Surveying', 'Architecture & Vastu'];
  const visible = selectedCat === 'All' ? COURSES : COURSES.filter((c) => c.category === selectedCat);

  const toggleEnroll = (id: string) => {
    setEnrolledIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="min-h-screen bg-[#F3F5F9] pb-24">
      <div className="max-w-6xl mx-auto px-4 pt-5 space-y-5">
        <div className="bg-gradient-to-r from-[#093649] to-[#0E7C86] text-white rounded-3xl p-5 sm:p-7 shadow-md">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold">
            <GraduationCap className="w-3.5 h-3.5 text-amber-300" />
            BuildMitra Academy • Civil &amp; Real Estate
          </span>
          <h1 className="text-2xl font-extrabold mt-1.5">Education Hub</h1>
          <p className="text-xs text-teal-100 mt-0.5">
            Practical courses, IS code guides, BOQ templates &amp; layout compliance training for engineers, builders &amp; homeowners.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                selectedCat === cat
                  ? 'bg-[#0E7C86] text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visible.map((c) => {
            const enrolled = enrolledIds.includes(c.id);
            return (
              <div
                key={c.id}
                className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-xs flex flex-col justify-between"
              >
                <div className="h-44 overflow-hidden relative">
                  <img src={c.thumb} alt={c.title} className="w-full h-full object-cover" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-900/75 text-white text-[10px] font-bold">
                    {c.category}
                  </span>
                </div>
                <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">{c.title}</h2>
                    <p className="text-xs text-slate-500 mt-1">{c.summary}</p>
                    <p className="text-[11px] font-bold text-[#0E7C86] mt-2">
                      {c.duration} • {c.level}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleEnroll(c.id)}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                      enrolled
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                    }`}
                  >
                    {enrolled ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Enrolled — Ready to Study</span>
                      </>
                    ) : (
                      <>
                        <PlayCircle className="w-4 h-4" />
                        <span>Start Free Module</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
