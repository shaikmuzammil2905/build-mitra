import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  Download,
  Edit3,
  FileText,
  FolderOpen,
  GitMerge,
  Layers,
  MapPin,
  Plus,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  Box,
  BarChart3,
  Table2,
  Network,
  IndianRupee,
  History,
  Navigation,
  X,
} from 'lucide-react';
import {
  ALL_AMENITY_OPTIONS,
  ApprovalAuthority,
  AUTHORITY_RULES,
  BoundaryMode,
  computeBoundaryGeometry,
  DEFAULT_LAYOUT_INPUT,
  GeneratedLayoutResult,
  GeneratedPlot,
  generateSiteLayout,
  parseAiLayoutPrompt,
  RoadFacing,
  SiteLayoutInput,
} from '../data/layoutEngineData';
import { SiteLayout2DViewer, SiteLayout3DViewer } from '../components/layout/SiteLayout2D3DViewer';
import { LayoutDownloadModal } from '../components/layout/LayoutDownloadModal';

type EngineScreen = 'home' | 'wizard' | 'generating' | 'dashboard';
type DashboardTab =
  | 'overview'
  | '2d'
  | '3d'
  | 'walkthrough'
  | 'bylaws'
  | 'schedule'
  | 'infra'
  | 'boq'
  | 'revisions';

const SAMPLE_AI_PROMPT = `Generate a residential gated community layout with the following specifications:
Land boundary: AB – 320 feet, BC – 420 feet, CD – 300 feet, DA – 430 feet, Diagonal AC – 520 feet.
Approval authority: BMRDA, Main road facing: South, Main road width: 40 feet, Internal roads: 30 feet.
Create 30 × 40 and 40 × 60 feet residential plots with landscaped parks, clubhouse, security cabin, grand entrance arch, streetlights, underground drainage, water supply and G+1 villa models.`;

export function HouseDesigns3DPage() {
  const navigate = useNavigate();

  const [screen, setScreen] = useState<EngineScreen>('home');
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [input, setInput] = useState<SiteLayoutInput>(DEFAULT_LAYOUT_INPUT);
  const [layout, setLayout] = useState<GeneratedLayoutResult>(() =>
    generateSiteLayout(DEFAULT_LAYOUT_INPUT)
  );
  const [savedProjects, setSavedProjects] = useState<GeneratedLayoutResult[]>(() => {
    try {
      const raw = localStorage.getItem('bm_saved_layouts');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [revisions, setRevisions] = useState<{ id: string; time: string; label: string; plotsCount: number }[]>([]);

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [selectedPlot, setSelectedPlot] = useState<GeneratedPlot | null>(null);
  const [editingPlotModal, setEditingPlotModal] = useState(false);
  const [editPlotDraft, setEditPlotDraft] = useState<{
    plotNumber: string;
    width: number;
    depth: number;
    facing: RoadFacing;
    status: 'Available' | 'Reserved' | 'Sold';
  } | null>(null);

  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState(SAMPLE_AI_PROMPT);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);

  const liveBoundary = useMemo(() => computeBoundaryGeometry(input), [input]);
  const liveAllocation = AUTHORITY_RULES[input.authority];

  const runGeneration = (customInput?: SiteLayoutInput) => {
    const targetInput = customInput || input;
    setScreen('generating');
    setTimeout(() => {
      const generated = generateSiteLayout(targetInput);
      setLayout(generated);
      setRevisions((prev) => [
        {
          id: generated.id,
          time: new Date().toLocaleTimeString(),
          label: `${generated.input.projectName} (${generated.input.authority})`,
          plotsCount: generated.plots.length,
        },
        ...prev,
      ]);
      const updatedSaved = [generated, ...savedProjects.filter((p) => p.id !== generated.id)].slice(0, 8);
      setSavedProjects(updatedSaved);
      localStorage.setItem('bm_saved_layouts', JSON.stringify(updatedSaved));
      setScreen('dashboard');
      setActiveTab('overview');
    }, 900);
  };

  const handleAiGenerate = () => {
    const patch = parseAiLayoutPrompt(aiPrompt);
    const merged = { ...input, ...patch };
    setInput(merged);
    setAiModalOpen(false);
    runGeneration(merged);
  };

  const handleSelectPlot = (plot: GeneratedPlot) => {
    setSelectedPlot(plot);
  };

  const openEditPlot = () => {
    if (!selectedPlot) return;
    setEditPlotDraft({
      plotNumber: selectedPlot.plotNumber,
      width: selectedPlot.width,
      depth: selectedPlot.depth,
      facing: selectedPlot.facing,
      status: selectedPlot.status,
    });
    setEditingPlotModal(true);
  };

  const savePlotEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlot || !editPlotDraft) return;
    const areaSqFt = Math.round(editPlotDraft.width * editPlotDraft.depth);
    const updatedPlot: GeneratedPlot = {
      ...selectedPlot,
      plotNumber: editPlotDraft.plotNumber,
      width: editPlotDraft.width,
      depth: editPlotDraft.depth,
      areaSqFt,
      areaSqYd: Number((areaSqFt / 9).toFixed(2)),
      facing: editPlotDraft.facing,
      status: editPlotDraft.status,
    };
    setLayout((prev) => ({
      ...prev,
      plots: prev.plots.map((p) => (p.id === updatedPlot.id ? updatedPlot : p)),
    }));
    setSelectedPlot(updatedPlot);
    setEditingPlotModal(false);
  };

  const handleSplitPlot = () => {
    if (!selectedPlot) return;
    const halfW = Math.max(15, Math.floor(selectedPlot.width / 2));
    const areaSqFt = Math.round(halfW * selectedPlot.depth);
    const first: GeneratedPlot = {
      ...selectedPlot,
      plotNumber: `${selectedPlot.plotNumber}A`,
      width: halfW,
      areaSqFt,
      areaSqYd: Number((areaSqFt / 9).toFixed(2)),
    };
    const second: GeneratedPlot = {
      ...selectedPlot,
      id: `${selectedPlot.id}-B`,
      plotNumber: `${selectedPlot.plotNumber}B`,
      x: selectedPlot.x + halfW + 1,
      width: selectedPlot.width - halfW,
      areaSqFt: Math.round((selectedPlot.width - halfW) * selectedPlot.depth),
      areaSqYd: Number((((selectedPlot.width - halfW) * selectedPlot.depth) / 9).toFixed(2)),
    };
    setLayout((prev) => ({
      ...prev,
      plots: prev.plots.flatMap((p) => (p.id === selectedPlot.id ? [first, second] : [p])),
    }));
    setSelectedPlot(first);
  };

  const updateBoqRate = (boqId: string, newRate: number) => {
    setLayout((prev) => {
      const updatedBoq = prev.boq.map((item) =>
        item.id === boqId ? { ...item, rate: newRate, total: Math.round(item.quantity * newRate) } : item
      );
      const totalBoqCost = updatedBoq.reduce((sum, i) => sum + i.total, 0);
      return {
        ...prev,
        boq: updatedBoq,
        totalBoqCost,
        costPerSaleableSqFt: Math.round(totalBoqCost / Math.max(1, prev.allocation.saleableSqFt)),
      };
    });
  };

  const toggleAmenity = (name: string) => {
    setInput((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(name)
        ? prev.amenities.filter((a) => a !== name)
        : [...prev.amenities, name],
    }));
  };

  const addBoundaryPoint = () => {
    setInput((prev) => ({
      ...prev,
      multiVertices: [
        ...prev.multiVertices,
        {
          id: `seg-${Date.now()}`,
          label: `V${prev.multiVertices.length} to A`,
          length: 120,
          bearing: 90,
        },
      ],
    }));
  };

  return (
    <div className="min-h-screen bg-[#F3F5F9] pb-24">
      {/* ============================================================ */}
      {/* SCREEN 1: HOME LAUNCHER (image copy 57.png Card 1) */}
      {/* ============================================================ */}
      {screen === 'home' && (
        <div className="max-w-4xl mx-auto px-4 pt-4 space-y-5">
          {/* Hero Banner */}
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#1E3A8A] via-[#1D4ED8] to-[#0EA5E9] text-white p-5 sm:p-7 shadow-lg">
            <div className="relative z-10 max-w-lg space-y-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-bold">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Layout DRG 2D &amp; 3D Engine
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                Create Smart Land Layouts
              </h1>
              <p className="text-xs sm:text-sm text-blue-100 font-medium">
                2D Plans • 3D Models • BOQ • Authority Compliance (BMRDA, BDA, BIAAPA, DTCP)
              </p>
            </div>
          </div>

          {/* 4 Main Action Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <button
              type="button"
              onClick={() => {
                setWizardStep(1);
                setScreen('wizard');
              }}
              className="bg-rose-50 hover:bg-rose-100/80 border border-rose-200/80 rounded-3xl p-4 text-left space-y-2.5 transition shadow-xs"
            >
              <div className="w-10 h-10 rounded-2xl bg-[#EF4444] text-white flex items-center justify-center shadow-sm">
                <Plus className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">Create New Project</h2>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Enter boundary &amp; generate 2D/3D
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setAiModalOpen(true)}
              className="bg-indigo-50 hover:bg-indigo-100/80 border border-indigo-200/80 rounded-3xl p-4 text-left space-y-2.5 transition shadow-xs"
            >
              <div className="w-10 h-10 rounded-2xl bg-[#4F46E5] text-white flex items-center justify-center shadow-sm">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">AI Generate Layout</h2>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Describe plot sizes &amp; roads in text
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSavedDrawerOpen(true)}
              className="bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200/80 rounded-3xl p-4 text-left space-y-2.5 transition shadow-xs"
            >
              <div className="w-10 h-10 rounded-2xl bg-[#10B981] text-white flex items-center justify-center shadow-sm">
                <FolderOpen className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">Open Saved Project</h2>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  {savedProjects.length} saved layout(s)
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => runGeneration(DEFAULT_LAYOUT_INPUT)}
              className="bg-amber-50 hover:bg-amber-100/80 border border-amber-200/80 rounded-3xl p-4 text-left space-y-2.5 transition shadow-xs"
            >
              <div className="w-10 h-10 rounded-2xl bg-[#F59E0B] text-white flex items-center justify-center shadow-sm">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">Sample Layouts</h2>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Load Sunrise 5-Acre BMRDA Demo
                </p>
              </div>
            </button>
          </div>

          {/* Quick Tools */}
          <div className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-xs">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
              Quick Tools
            </h3>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setSavedDrawerOpen(true)}
                className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-[#2563EB] transition"
              >
                <Building2 className="w-5 h-5" />
                <span className="text-xs font-bold">My Projects</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setScreen('dashboard');
                  setActiveTab('boq');
                }}
                className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-[#2563EB] transition"
              >
                <FileText className="w-5 h-5" />
                <span className="text-xs font-bold">BOQ Reports</span>
              </button>
              <button
                type="button"
                onClick={() => setDownloadModalOpen(true)}
                className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-[#2563EB] transition"
              >
                <Download className="w-5 h-5" />
                <span className="text-xs font-bold">Downloads (₹20)</span>
              </button>
            </div>
          </div>

          {/* Instant Preview of Current Layout */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Interactive 2D &amp; 3D Engine Preview
                </h3>
                <p className="text-xs text-slate-500">
                  One set of measurements drives both 2D CAD &amp; 3D Site Models
                </p>
              </div>
              <button
                type="button"
                onClick={() => setScreen('dashboard')}
                className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold flex items-center gap-1.5"
              >
                <span>Open Full Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <SiteLayout3DViewer
              layout={layout}
              selectedPlotId={selectedPlot?.id}
              onSelectPlot={(p) => {
                setSelectedPlot(p);
                setScreen('dashboard');
              }}
            />
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* SCREEN 2: 5-STEP INPUT WIZARD (image copy 57.png) */}
      {/* ============================================================ */}
      {screen === 'wizard' && (
        <div className="max-w-2xl mx-auto px-3.5 pt-4">
          <div className="bg-white rounded-3xl shadow-md border border-slate-200/80 overflow-hidden">
            {/* Header & Stepper */}
            <div className="px-5 pt-4 pb-3 border-b border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  wizardStep === 1 ? setScreen('home') : setWizardStep((s) => (s - 1) as 1 | 2 | 3 | 4 | 5)
                }
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-700"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h1 className="text-base font-extrabold text-slate-900">
                {wizardStep === 1 && 'Project Details'}
                {wizardStep === 2 && 'Land Boundary'}
                {wizardStep === 3 && 'Planning Rules'}
                {wizardStep === 4 && 'Plot Configuration'}
                {wizardStep === 5 && 'Amenities & 3D Options'}
              </h1>
              <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold">
                {wizardStep}/5
              </span>
            </div>

            {/* 5-step progress */}
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-[11px] font-bold">
              {['Project', 'Boundary', 'Planning', 'Plots', 'Amenities'].map((lbl, idx) => {
                const n = idx + 1;
                const done = wizardStep > n;
                const curr = wizardStep === n;
                return (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setWizardStep(n as 1 | 2 | 3 | 4 | 5)}
                    className={`flex flex-col items-center gap-1 ${
                      curr ? 'text-[#2563EB]' : done ? 'text-[#10B981]' : 'text-slate-400'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] ${
                        done
                          ? 'bg-[#10B981] text-white'
                          : curr
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {done ? '✓' : n}
                    </span>
                    <span>{lbl}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-5 space-y-4">
              {/* STEP 1: Project Details */}
              {wizardStep === 1 && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Project Name *
                      </label>
                      <input
                        type="text"
                        value={input.projectName}
                        onChange={(e) => setInput({ ...input, projectName: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Developer / Owner *
                      </label>
                      <input
                        type="text"
                        value={input.developerName}
                        onChange={(e) => setInput({ ...input, developerName: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Project Type *
                      </label>
                      <select
                        value={input.projectType}
                        onChange={(e) => setInput({ ...input, projectType: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                      >
                        {[
                          'Residential open plots',
                          'Gated community',
                          'Villa layout',
                          'Farmhouse plots',
                          'Commercial plots',
                          'Industrial layout',
                          'Mixed-use development',
                        ].map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Measurement Unit
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {(['Feet', 'Metres'] as const).map((u) => (
                          <button
                            key={u}
                            type="button"
                            onClick={() => setInput({ ...input, unit: u })}
                            className={`py-2.5 rounded-xl border text-xs font-bold ${
                              input.unit === u
                                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                : 'bg-slate-50 text-slate-700 border-slate-200'
                            }`}
                          >
                            {u}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">State *</label>
                      <input
                        type="text"
                        value={input.state}
                        onChange={(e) => setInput({ ...input, state: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">District *</label>
                      <input
                        type="text"
                        value={input.district}
                        onChange={(e) => setInput({ ...input, district: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Village / City
                      </label>
                      <input
                        type="text"
                        value={input.villageCity}
                        onChange={(e) => setInput({ ...input, villageCity: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Survey Number
                      </label>
                      <input
                        type="text"
                        value={input.surveyNumber}
                        onChange={(e) => setInput({ ...input, surveyNumber: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Land Boundary (image copy 48.png & image copy 49.png) */}
              {wizardStep === 2 && (
                <div className="space-y-4">
                  <p className="text-xs font-bold text-slate-700">Select land boundary type</p>
                  <div className="grid grid-cols-2 gap-3">
                    {(
                      [
                        { id: 'regular', title: 'Regular site', sub: 'Square / Rectangular' },
                        { id: 'four_side', title: 'Four-side irregular', sub: 'Four sides + diagonal' },
                        { id: 'multi_vertex', title: 'Multi-vertex site', sub: 'Multiple boundary segments' },
                        { id: 'upload', title: 'Map / Survey upload', sub: 'DXF / KML / GeoJSON / PDF' },
                      ] as { id: BoundaryMode; title: string; sub: string }[]
                    ).map((m) => {
                      const active = input.boundaryMode === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setInput({ ...input, boundaryMode: m.id })}
                          className={`p-3.5 rounded-2xl border text-left transition ${
                            active
                              ? 'border-[#2563EB] bg-blue-50/70 ring-2 ring-blue-500/20'
                              : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100'
                          }`}
                        >
                          <div className="w-full h-14 rounded-xl bg-slate-900 mb-2 flex items-center justify-center">
                            {m.id === 'regular' && (
                              <div className="w-16 h-10 border-2 border-emerald-400" />
                            )}
                            {m.id === 'four_side' && (
                              <svg viewBox="0 0 80 50" className="w-16 h-10">
                                <polygon points="10,42 70,38 62,8 14,14" fill="none" stroke="#4ade80" strokeWidth="2" />
                                <line x1="10" y1="42" x2="62" y2="8" stroke="#fff" strokeDasharray="3 3" strokeWidth="1.2" />
                              </svg>
                            )}
                            {m.id === 'multi_vertex' && (
                              <svg viewBox="0 0 80 50" className="w-16 h-10">
                                <polygon points="10,42 66,42 72,22 48,18 48,8 10,12" fill="none" stroke="#4ade80" strokeWidth="2" />
                              </svg>
                            )}
                            {m.id === 'upload' && <Upload className="w-6 h-6 text-emerald-400" />}
                          </div>
                          <p className="text-xs font-extrabold text-slate-900">{m.title}</p>
                          <p className="text-[11px] text-slate-500">{m.sub}</p>
                        </button>
                      );
                    })}
                  </div>

                  {input.boundaryMode === 'regular' && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Side AB ({input.unit})
                        </label>
                        <input
                          type="number"
                          value={input.sideAB}
                          onChange={(e) => setInput({ ...input, sideAB: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Side BC ({input.unit})
                        </label>
                        <input
                          type="number"
                          value={input.sideBC}
                          onChange={(e) => setInput({ ...input, sideBC: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                        />
                      </div>
                    </div>
                  )}

                  {input.boundaryMode === 'four_side' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {[
                        { key: 'sideAB', label: `Side AB (${input.unit})` },
                        { key: 'sideBC', label: `Side BC (${input.unit})` },
                        { key: 'sideCD', label: `Side CD (${input.unit})` },
                        { key: 'sideDA', label: `Side DA (${input.unit})` },
                        { key: 'diagonalAC', label: `Diagonal AC (${input.unit})` },
                        { key: 'northBearing', label: 'North Bearing (°)' },
                      ].map((f) => (
                        <div key={f.key}>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            {f.label}
                          </label>
                          <input
                            type="number"
                            value={(input as any)[f.key]}
                            onChange={(e) =>
                              setInput({ ...input, [f.key]: Number(e.target.value) })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {input.boundaryMode === 'multi_vertex' && (
                    <div className="space-y-2">
                      {input.multiVertices.map((seg, idx) => (
                        <div key={seg.id} className="grid grid-cols-12 gap-2 items-center">
                          <input
                            type="text"
                            value={seg.label}
                            onChange={(e) => {
                              const next = [...input.multiVertices];
                              next[idx] = { ...seg, label: e.target.value };
                              setInput({ ...input, multiVertices: next });
                            }}
                            className="col-span-4 px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                          />
                          <input
                            type="number"
                            value={seg.length}
                            onChange={(e) => {
                              const next = [...input.multiVertices];
                              next[idx] = { ...seg, length: Number(e.target.value) };
                              setInput({ ...input, multiVertices: next });
                            }}
                            placeholder="Length"
                            className="col-span-4 px-2.5 py-2 rounded-xl border border-slate-200 text-xs"
                          />
                          <input
                            type="number"
                            value={seg.bearing}
                            onChange={(e) => {
                              const next = [...input.multiVertices];
                              next[idx] = { ...seg, bearing: Number(e.target.value) };
                              setInput({ ...input, multiVertices: next });
                            }}
                            placeholder="Bearing °"
                            className="col-span-3 px-2.5 py-2 rounded-xl border border-slate-200 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setInput({
                                ...input,
                                multiVertices: input.multiVertices.filter((s) => s.id !== seg.id),
                              })
                            }
                            className="col-span-1 text-red-500 flex justify-center"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={addBoundaryPoint}
                        className="px-3.5 py-2 rounded-xl bg-blue-50 text-[#2563EB] text-xs font-bold flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Boundary Point
                      </button>
                    </div>
                  )}

                  {input.boundaryMode === 'upload' && (
                    <label className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 cursor-pointer hover:border-[#2563EB]">
                      <Upload className="w-7 h-7 text-[#2563EB] mb-2" />
                      <span className="text-xs font-bold text-slate-800">
                        {input.uploadedFileName || 'Upload Survey Drawing (DXF, KML, GeoJSON, PDF)'}
                      </span>
                      <input
                        type="file"
                        accept=".dxf,.kml,.geojson,.json,.pdf"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) setInput({ ...input, uploadedFileName: f.name });
                        }}
                        className="hidden"
                      />
                    </label>
                  )}

                  {/* Auto Calculated Area Banner */}
                  <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 grid grid-cols-3 gap-2 text-center">
                    <div>
                      <p className="text-[10px] font-bold text-emerald-700 uppercase">Total Area</p>
                      <p className="text-sm font-extrabold text-emerald-950">
                        {Math.round(liveBoundary.areaSqFt).toLocaleString('en-IN')} sq.ft
                      </p>
                      <p className="text-[10px] text-emerald-700">
                        ({(liveBoundary.areaSqFt / 43560).toFixed(2)} Acres)
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-emerald-700 uppercase">Perimeter</p>
                      <p className="text-sm font-extrabold text-emerald-950">
                        {Math.round(liveBoundary.perimeterFt)} ft
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-emerald-700 uppercase">Closure Error</p>
                      <p className="text-sm font-extrabold text-emerald-950">
                        {liveBoundary.closureErrorPct}%
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: Planning Rules */}
              {wizardStep === 3 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Approval Authority *
                      </label>
                      <select
                        value={input.authority}
                        onChange={(e) =>
                          setInput({ ...input, authority: e.target.value as ApprovalAuthority })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                      >
                        {(['BMRDA', 'BDA', 'BIAAPA', 'DTCP'] as ApprovalAuthority[]).map((a) => (
                          <option key={a} value={a}>
                            {a}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Main Road Facing *
                      </label>
                      <select
                        value={input.mainRoadFacing}
                        onChange={(e) =>
                          setInput({ ...input, mainRoadFacing: e.target.value as RoadFacing })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                      >
                        {(['South', 'North', 'East', 'West'] as RoadFacing[]).map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Main Road Width (ft) *
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {([30, 40, 50, 60] as const).map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => setInput({ ...input, mainRoadWidth: w })}
                          className={`py-2 rounded-xl border text-xs font-bold ${
                            input.mainRoadWidth === w
                              ? 'bg-[#2563EB] text-white border-[#2563EB]'
                              : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          {w} ft
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Internal Road Width *
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {([30, 40] as const).map((w) => (
                          <button
                            key={w}
                            type="button"
                            onClick={() => setInput({ ...input, internalRoadWidth: w })}
                            className={`py-2 rounded-xl border text-xs font-bold ${
                              input.internalRoadWidth === w
                                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                : 'bg-white text-slate-700 border-slate-200'
                            }`}
                          >
                            {w} ft
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Drain Buffer (m)
                      </label>
                      <div className="grid grid-cols-4 gap-1">
                        {(['None', '5m', '10m', '15m'] as const).map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setInput({ ...input, drainBuffer: d })}
                            className={`py-2 rounded-xl border text-[11px] font-bold ${
                              input.drainBuffer === d
                                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                : 'bg-white text-slate-700 border-slate-200'
                            }`}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Land Allocation Preview */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                    <p className="text-xs font-extrabold text-slate-900">
                      Land Allocation (Auto — {input.authority})
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex justify-between p-2 rounded-xl bg-white border border-slate-100">
                        <span className="text-slate-600">Saleable Plots</span>
                        <span className="font-extrabold text-[#2563EB]">
                          {liveAllocation.maxSaleablePct}%
                        </span>
                      </div>
                      <div className="flex justify-between p-2 rounded-xl bg-white border border-slate-100">
                        <span className="text-slate-600">Roads</span>
                        <span className="font-extrabold text-rose-600">
                          {liveAllocation.minRoadPct}%+
                        </span>
                      </div>
                      <div className="flex justify-between p-2 rounded-xl bg-white border border-slate-100">
                        <span className="text-slate-600">Parks &amp; Open</span>
                        <span className="font-extrabold text-emerald-600">
                          {liveAllocation.minParkPct}%+
                        </span>
                      </div>
                      <div className="flex justify-between p-2 rounded-xl bg-white border border-slate-100">
                        <span className="text-slate-600">Civic Amenities</span>
                        <span className="font-extrabold text-purple-600">
                          {liveAllocation.minCivicPct}%+
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4: Plot Configuration */}
              {wizardStep === 4 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2.5">
                    {(
                      [
                        { id: 'uniform', title: 'Uniform Plots', sub: 'Same size for all plots' },
                        { id: 'mixed', title: 'Mixed Plots', sub: 'Multiple sizes (30×40, 40×60)' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setInput({ ...input, plotMode: m.id })}
                        className={`p-3 rounded-2xl border text-left ${
                          input.plotMode === m.id
                            ? 'border-[#2563EB] bg-blue-50/70'
                            : 'border-slate-200'
                        }`}
                      >
                        <p className="text-xs font-extrabold text-slate-900">{m.title}</p>
                        <p className="text-[11px] text-slate-500">{m.sub}</p>
                      </button>
                    ))}
                  </div>

                  {input.plotMode === 'uniform' ? (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Plot Width (ft)
                        </label>
                        <input
                          type="number"
                          value={input.plotWidth}
                          onChange={(e) => setInput({ ...input, plotWidth: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Plot Depth (ft)
                        </label>
                        <input
                          type="number"
                          value={input.plotDepth}
                          onChange={(e) => setInput({ ...input, plotDepth: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Choose Plot Sizes
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {['20x30', '30x40', '30x50', '40x50', '40x60', '50x80'].map((sz) => {
                          const checked = input.mixedSizes.includes(sz);
                          return (
                            <button
                              key={sz}
                              type="button"
                              onClick={() =>
                                setInput({
                                  ...input,
                                  mixedSizes: checked
                                    ? input.mixedSizes.filter((s) => s !== sz)
                                    : [...input.mixedSizes, sz],
                                })
                              }
                              className={`py-2 rounded-xl border text-xs font-bold ${
                                checked
                                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                  : 'bg-white text-slate-700 border-slate-200'
                              }`}
                            >
                              {sz.replace('x', ' × ')} ft
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Plot Number Prefix
                      </label>
                      <input
                        type="text"
                        value={input.plotPrefix}
                        onChange={(e) => setInput({ ...input, plotPrefix: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Road Pattern &amp; Material
                      </label>
                      <select
                        value={input.roadMaterial}
                        onChange={(e) =>
                          setInput({ ...input, roadMaterial: e.target.value as any })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                      >
                        <option value="Asphalt">Asphalt Road</option>
                        <option value="Concrete">Concrete Road</option>
                        <option value="Paver blocks">Paver Blocks</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    {[
                      { key: 'enableCornerPlots', label: 'Corner Plots Highlight' },
                      { key: 'vastuPreference', label: 'Vastu Facing Preference' },
                      { key: 'phasedRelease', label: 'Phased Release (40% / 30% / 30%)' },
                      { key: 'showBuildings', label: 'Show 3D Villa Models on Plots' },
                    ].map((t) => (
                      <label
                        key={t.key}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs font-bold text-slate-800 cursor-pointer"
                      >
                        <span>{t.label}</span>
                        <input
                          type="checkbox"
                          checked={Boolean((input as any)[t.key])}
                          onChange={(e) => setInput({ ...input, [t.key]: e.target.checked })}
                          className="w-4 h-4 rounded text-[#2563EB]"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 5: Amenities & 3D Options */}
              {wizardStep === 5 && (
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-bold text-slate-700 mb-2">
                      Select Amenities (Min. 10% Park &amp; 5% Civic)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                      {ALL_AMENITY_OPTIONS.map((am) => {
                        const checked = input.amenities.includes(am);
                        return (
                          <label
                            key={am}
                            className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                              checked
                                ? 'bg-blue-50/70 border-[#2563EB] text-[#1E3A8A]'
                                : 'bg-white border-slate-200 text-slate-700'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleAmenity(am)}
                              className="w-4 h-4 rounded text-[#2563EB]"
                            />
                            <span>{am}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3D Terrain, Buildings & Landscape */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <p className="text-xs font-extrabold text-slate-900">
                      3D Model &amp; Landscape Appearance
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Terrain
                        </label>
                        <select
                          value={input.terrain}
                          onChange={(e) => setInput({ ...input, terrain: e.target.value as any })}
                          className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                        >
                          <option value="Flat">Flat</option>
                          <option value="Sloped">Sloped</option>
                          <option value="Irregular">Irregular</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Villa Floors
                        </label>
                        <select
                          value={input.floors}
                          onChange={(e) => setInput({ ...input, floors: e.target.value as any })}
                          className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                        >
                          <option value="Ground">Ground</option>
                          <option value="G+1">G+1</option>
                          <option value="G+2">G+2</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Lighting
                        </label>
                        <select
                          value={input.lighting}
                          onChange={(e) => setInput({ ...input, lighting: e.target.value as any })}
                          className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                        >
                          <option value="Day">Day</option>
                          <option value="Sunset">Sunset</option>
                          <option value="Night">Night</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Footer Nav Buttons */}
              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    wizardStep === 1
                      ? setScreen('home')
                      : setWizardStep((s) => (s - 1) as 1 | 2 | 3 | 4 | 5)
                  }
                  className="px-4 py-3 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs"
                >
                  Back
                </button>
                {wizardStep < 5 ? (
                  <button
                    type="button"
                    onClick={() => setWizardStep((s) => (s + 1) as 1 | 2 | 3 | 4 | 5)}
                    className="flex-1 py-3 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-extrabold text-sm flex items-center justify-center gap-2"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => runGeneration()}
                    className="flex-1 py-3 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-extrabold text-sm flex items-center justify-center gap-2"
                  >
                    <span>Generate Layout</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* SCREEN 3: GENERATING LOADER (image copy 57.png Card 7) */}
      {/* ============================================================ */}
      {screen === 'generating' && (
        <div className="min-h-[75vh] flex items-center justify-center px-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-xl border border-slate-100 text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 text-[#2563EB] mx-auto flex items-center justify-center animate-pulse">
              <Box className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">Generating Your Layout</h2>
              <p className="text-xs text-slate-500 mt-1">
                Synchronizing 2D geometry, {input.authority} rules &amp; 3D site model...
              </p>
            </div>
            <div className="space-y-2 text-left text-xs font-semibold text-slate-700 bg-slate-50 p-4 rounded-2xl">
              <p className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-4 h-4" /> Processing land boundary
              </p>
              <p className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-4 h-4" /> Applying planning rules ({input.authority})
              </p>
              <p className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-4 h-4" /> Creating plot subdivision
              </p>
              <p className="flex items-center gap-2 text-[#2563EB]">
                <Sparkles className="w-4 h-4 animate-spin" /> Building 2D layout &amp; 3D model...
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* SCREEN 4: SYNCHRONIZED 2D & 3D DASHBOARD (9 TABS) */}
      {/* ============================================================ */}
      {screen === 'dashboard' && (
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 pt-4 space-y-4">
          {/* Top Bar */}
          <div className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setScreen('home')}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-lg font-extrabold text-slate-900">
                    {layout.input.projectName}
                  </h1>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                    {layout.compliance.overallStatus}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  {layout.totalAreaAcres} Acres • {layout.plots.length} Plots • {layout.input.authority}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setWizardStep(1);
                  setScreen('wizard');
                }}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Inputs</span>
              </button>
              <button
                type="button"
                onClick={() => setDownloadModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download ₹20</span>
              </button>
            </div>
          </div>

          {/* 9 Horizontal Scrollable Dashboard Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {(
              [
                { id: 'overview', label: 'Overview', icon: Layers },
                { id: '2d', label: '2D Master Layout', icon: Compass },
                { id: '3d', label: '3D Site Model', icon: Box },
                { id: 'walkthrough', label: 'Virtual Walkthrough', icon: Navigation },
                { id: 'bylaws', label: 'Area & Bylaw Statement', icon: BarChart3 },
                { id: 'schedule', label: 'Plot Schedule', icon: Table2 },
                { id: 'infra', label: 'Infrastructure Layout', icon: Network },
                { id: 'boq', label: 'Development BOQ', icon: IndianRupee },
                { id: 'revisions', label: 'Revisions & Downloads', icon: History },
              ] as { id: DashboardTab; label: string; icon: React.ElementType }[]
            ).map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition ${
                    active
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB CONTENT */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <SiteLayout3DViewer
                layout={layout}
                selectedPlotId={selectedPlot?.id}
                onSelectPlot={handleSelectPlot}
              />

              {/* 6 Summary KPIs (image copy 57.png Card 8) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { label: 'Total Area', value: `${layout.totalAreaAcres} Acres` },
                  { label: 'Total Plots', value: String(layout.plots.length) },
                  { label: 'Saleable Area', value: `${layout.allocation.saleablePct}%` },
                  { label: 'Road Area', value: `${layout.allocation.roadPct}%` },
                  { label: 'Park / Open', value: `${layout.allocation.parkPct}%` },
                  { label: 'Civic Amenities', value: `${layout.allocation.civicPct}%` },
                ].map((k) => (
                  <div
                    key={k.label}
                    className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs"
                  >
                    <p className="text-[11px] font-semibold text-slate-500">{k.label}</p>
                    <p className="text-base font-extrabold text-slate-900 mt-1">{k.value}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setDownloadModalOpen(true)}
                  className="py-3 rounded-2xl bg-white border border-slate-200 text-xs font-extrabold text-slate-800 flex items-center justify-center gap-1.5"
                >
                  <Download className="w-4 h-4 text-[#2563EB]" />
                  <span>Download (₹20)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('2d')}
                  className="py-3 rounded-2xl bg-white border border-slate-200 text-xs font-extrabold text-slate-800 flex items-center justify-center gap-1.5"
                >
                  <Compass className="w-4 h-4 text-emerald-600" />
                  <span>2D Drawing</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('boq')}
                  className="py-3 rounded-2xl bg-[#DC2626] text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>View BOQ</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === '2d' && (
            <SiteLayout2DViewer
              layout={layout}
              selectedPlotId={selectedPlot?.id}
              onSelectPlot={handleSelectPlot}
              colorByPhase={layout.input.phasedRelease}
            />
          )}

          {activeTab === '3d' && (
            <SiteLayout3DViewer
              layout={layout}
              selectedPlotId={selectedPlot?.id}
              onSelectPlot={handleSelectPlot}
            />
          )}

          {activeTab === 'walkthrough' && (
            <SiteLayout3DViewer
              layout={layout}
              selectedPlotId={selectedPlot?.id}
              onSelectPlot={handleSelectPlot}
              walkthroughActive
            />
          )}

          {activeTab === 'infra' && (
            <SiteLayout2DViewer
              layout={layout}
              selectedPlotId={selectedPlot?.id}
              onSelectPlot={handleSelectPlot}
              showInfraLayer
            />
          )}

          {activeTab === 'bylaws' && (
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900">
                  Area &amp; Bylaw Compliance Statement ({layout.input.authority})
                </h2>
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                  {layout.compliance.overallStatus}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <p className="font-extrabold text-slate-900">Land Allocation Breakdown</p>
                  <p>Total Land Area: <strong>{layout.totalAreaSqFt.toLocaleString('en-IN')} sq.ft</strong> ({layout.totalAreaAcres} Acres)</p>
                  <p>Saleable Plots ({layout.allocation.saleablePct}%): <strong>{layout.allocation.saleableSqFt.toLocaleString('en-IN')} sq.ft</strong></p>
                  <p>Roads ({layout.allocation.roadPct}%): <strong>{layout.allocation.roadSqFt.toLocaleString('en-IN')} sq.ft</strong></p>
                  <p>Parks &amp; Open Space ({layout.allocation.parkPct}%): <strong>{layout.allocation.parkSqFt.toLocaleString('en-IN')} sq.ft</strong></p>
                  <p>Civic Amenities ({layout.allocation.civicPct}%): <strong>{layout.allocation.civicSqFt.toLocaleString('en-IN')} sq.ft</strong></p>
                </div>
                <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-1.5">
                  <p className="font-extrabold text-emerald-950">Authority Checks</p>
                  {layout.compliance.notes.map((n) => (
                    <p key={n} className="flex items-center gap-1.5 text-emerald-900">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                      <span>{n}</span>
                    </p>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'schedule' && (
            <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs overflow-x-auto">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-extrabold text-slate-900">
                  Plot Schedule ({layout.plots.length} Plots)
                </h2>
                <button
                  type="button"
                  onClick={() => setDownloadModalOpen(true)}
                  className="px-3 py-1.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold"
                >
                  Export Schedule (₹20)
                </button>
              </div>
              <table className="w-full text-left text-xs min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                    <th className="py-2">Plot #</th>
                    <th>Dimensions</th>
                    <th>Sq.ft</th>
                    <th>Sq.yds</th>
                    <th>Facing</th>
                    <th>Phase</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {layout.plots.map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => handleSelectPlot(p)}
                      className="hover:bg-blue-50/50 cursor-pointer"
                    >
                      <td className="py-2.5 font-extrabold text-[#2563EB]">{p.plotNumber}</td>
                      <td>{p.width} × {p.depth} ft</td>
                      <td className="font-semibold">{p.areaSqFt.toLocaleString('en-IN')}</td>
                      <td>{p.areaSqYd}</td>
                      <td>{p.facing}</td>
                      <td>{p.phase}</td>
                      <td>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            p.status === 'Available'
                              ? 'bg-emerald-100 text-emerald-800'
                              : p.status === 'Reserved'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-200 text-slate-700'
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
          )}

          {activeTab === 'boq' && (
            <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Development BOQ (Editable Rates)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Edit any unit rate below to recalculate total development cost in real time.
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-extrabold text-[#1E3A8A]">
                    ₹{layout.totalBoqCost.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[11px] font-bold text-slate-500">
                    ₹{layout.costPerSaleableSqFt}/sq.ft saleable cost
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[580px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                      <th className="py-2">Component</th>
                      <th>Qty</th>
                      <th>Unit</th>
                      <th>Rate (₹)</th>
                      <th className="text-right">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {layout.boq.map((b) => (
                      <tr key={b.id}>
                        <td className="py-2.5 font-bold text-slate-800">{b.component}</td>
                        <td>{b.quantity.toLocaleString('en-IN')}</td>
                        <td>{b.unit}</td>
                        <td>
                          <input
                            type="number"
                            value={b.rate}
                            onChange={(e) => updateBoqRate(b.id, Number(e.target.value) || 0)}
                            className="w-24 px-2 py-1 rounded-lg border border-slate-200 text-xs font-bold"
                          />
                        </td>
                        <td className="text-right font-extrabold text-slate-900">
                          ₹{b.total.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'revisions' && (
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900">
                  Revision History &amp; Downloads
                </h2>
                <button
                  type="button"
                  onClick={() => setDownloadModalOpen(true)}
                  className="px-4 py-2 rounded-xl bg-[#DC2626] text-white text-xs font-extrabold flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Files (₹20)</span>
                </button>
              </div>
              <div className="space-y-2">
                {revisions.length === 0 ? (
                  <p className="text-xs text-slate-500">Current session layout is active.</p>
                ) : (
                  revisions.map((r) => (
                    <div
                      key={r.id}
                      className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900">{r.label}</p>
                        <p className="text-slate-500">{r.time} · {r.plotsCount} Plots</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-blue-100 text-[#2563EB] font-bold text-[10px]">
                        Saved
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* CLICK-ANY-PLOT DETAILS PANEL (image copy 56.png & image copy 58.png) */}
          {selectedPlot && (
            <div className="bg-white rounded-3xl p-4 sm:p-5 border-2 border-[#2563EB]/30 shadow-lg space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900">
                  Plot {selectedPlot.plotNumber}
                </h3>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                    {selectedPlot.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedPlot(null)}
                    className="p-1.5 rounded-full bg-slate-100 text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Visual Plot Card (image copy 56.png) */}
              <div className="bg-slate-900 rounded-2xl p-4 text-center text-white space-y-2">
                <p className="text-xs text-slate-300 font-bold">{selectedPlot.width} ft</p>
                <div className="flex items-center justify-center gap-4">
                  <span className="text-xs text-slate-300 font-bold">{selectedPlot.depth} ft</span>
                  <div className="w-40 h-32 rounded-xl border-2 border-emerald-400 bg-emerald-950/60 flex flex-col items-center justify-center">
                    <p className="text-xl font-extrabold">{selectedPlot.plotNumber}</p>
                    <p className="text-xs text-emerald-200">
                      {selectedPlot.areaSqFt.toLocaleString('en-IN')} sq. ft.
                    </p>
                    <p className="text-[11px] text-slate-300 mt-1">
                      {selectedPlot.facing} facing
                    </p>
                  </div>
                  <span className="text-xs text-slate-300 font-bold">{selectedPlot.depth} ft</span>
                </div>
                <div className="mx-auto max-w-xs py-1.5 rounded-lg bg-slate-600 text-[10px] font-bold tracking-widest uppercase">
                  {selectedPlot.roadWidth} FT ROAD
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50">
                  <p className="text-slate-500">Plot Dimensions</p>
                  <p className="font-extrabold text-slate-900">
                    {selectedPlot.width} × {selectedPlot.depth} ft
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50">
                  <p className="text-slate-500">Total Area</p>
                  <p className="font-extrabold text-slate-900">
                    {selectedPlot.areaSqFt.toLocaleString('en-IN')} sq. ft.
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50">
                  <p className="text-slate-500">Square Yards</p>
                  <p className="font-extrabold text-slate-900">{selectedPlot.areaSqYd}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50">
                  <p className="text-slate-500">Facing</p>
                  <p className="font-extrabold text-slate-900">{selectedPlot.facing}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50">
                  <p className="text-slate-500">Plot Type</p>
                  <p className="font-extrabold text-slate-900">{selectedPlot.plotType}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50">
                  <p className="text-slate-500">Release Phase</p>
                  <p className="font-extrabold text-slate-900">{selectedPlot.phase}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={openEditPlot}
                  className="flex-1 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#2563EB] text-xs font-extrabold flex items-center justify-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Plot</span>
                </button>
                <button
                  type="button"
                  onClick={handleSplitPlot}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold flex items-center justify-center gap-1.5"
                >
                  <GitMerge className="w-3.5 h-3.5" />
                  <span>Split Plot</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDownloadModalOpen(true)}
                  className="w-full sm:w-auto sm:flex-1 py-2.5 px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Design ₹20</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* AI Prompt Modal */}
      {aiModalOpen && (
        <div className="fixed inset-0 z-[80] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#4F46E5]" />
                <h3 className="text-base font-extrabold text-slate-900">
                  AI Prompt-Based Layout Generator
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAiModalOpen(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Enter site boundaries, authority (BMRDA/BDA/BIAAPA/DTCP), road widths, plot sizes &amp; amenities. Our geometry engine converts it into synchronized 2D &amp; 3D models.
            </p>
            <textarea
              rows={6}
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              className="w-full p-3.5 rounded-2xl border border-slate-200 text-xs leading-relaxed focus:outline-none focus:border-[#4F46E5]"
            />
            <button
              type="button"
              onClick={handleAiGenerate}
              className="w-full py-3 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-extrabold text-sm flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Extract Inputs &amp; Generate 2D + 3D</span>
            </button>
          </div>
        </div>
      )}

      {/* Saved Projects Modal */}
      {savedDrawerOpen && (
        <div className="fixed inset-0 z-[80] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Saved Site Layouts</h3>
              <button
                type="button"
                onClick={() => setSavedDrawerOpen(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {savedProjects.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                No saved projects yet. Generate a layout or load the Sample Layout!
              </p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {savedProjects.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => {
                      setLayout(proj);
                      setInput(proj.input);
                      setSavedDrawerOpen(false);
                      setScreen('dashboard');
                    }}
                    className="w-full p-3 rounded-2xl border border-slate-200 hover:border-[#2563EB] text-left flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">
                        {proj.input.projectName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {proj.totalAreaAcres} Acres · {proj.plots.length} Plots · {proj.input.authority}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#2563EB]" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Plot Modal */}
      {editingPlotModal && editPlotDraft && (
        <div className="fixed inset-0 z-[80] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={savePlotEdit}
            className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-3.5"
          >
            <h3 className="text-base font-extrabold text-slate-900">Edit Plot Geometry</h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Plot Number</label>
              <input
                type="text"
                value={editPlotDraft.plotNumber}
                onChange={(e) =>
                  setEditPlotDraft({ ...editPlotDraft, plotNumber: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Width (ft)</label>
                <input
                  type="number"
                  value={editPlotDraft.width}
                  onChange={(e) =>
                    setEditPlotDraft({ ...editPlotDraft, width: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Depth (ft)</label>
                <input
                  type="number"
                  value={editPlotDraft.depth}
                  onChange={(e) =>
                    setEditPlotDraft({ ...editPlotDraft, depth: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Facing</label>
                <select
                  value={editPlotDraft.facing}
                  onChange={(e) =>
                    setEditPlotDraft({ ...editPlotDraft, facing: e.target.value as RoadFacing })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="South">South</option>
                  <option value="North">North</option>
                  <option value="East">East</option>
                  <option value="West">West</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
                <select
                  value={editPlotDraft.status}
                  onChange={(e) =>
                    setEditPlotDraft({ ...editPlotDraft, status: e.target.value as any })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="Available">Available</option>
                  <option value="Reserved">Reserved</option>
                  <option value="Sold">Sold</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditingPlotModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold"
              >
                Update 2D &amp; 3D
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ₹20 Paid Layout Download Modal (image copy 58.png) */}
      <LayoutDownloadModal
        open={downloadModalOpen}
        onClose={() => setDownloadModalOpen(false)}
        layout={layout}
        selectedPlot={selectedPlot}
        pricePerDownload={20}
      />
    </div>
  );
}
export default HouseDesigns3DPage;
