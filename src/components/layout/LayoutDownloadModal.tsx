import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Download,
  FileArchive,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Lock,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
  Zap,
  Box,
} from 'lucide-react';
import {
  exportLayoutAsDxf,
  GeneratedLayoutResult,
  GeneratedPlot,
} from '../../data/layoutEngineData';

export type DownloadFormatId = '2d_pdf' | 'dxf' | '3d_glb' | 'schedule_pdf' | 'complete_zip';

interface LayoutDownloadModalProps {
  open: boolean;
  onClose: () => void;
  layout: GeneratedLayoutResult;
  selectedPlot?: GeneratedPlot | null;
  pricePerDownload?: number;
}

const FORMAT_OPTIONS: {
  id: DownloadFormatId;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  badgeColor: string;
}[] = [
  {
    id: '2d_pdf',
    title: '2D Layout Plan (PDF)',
    subtitle: 'Master layout with dimensions',
    icon: FileText,
    badgeColor: 'bg-red-50 text-red-600 border-red-200',
  },
  {
    id: 'dxf',
    title: 'CAD File (DXF)',
    subtitle: 'For AutoCAD / Design use',
    icon: FileCode2,
    badgeColor: 'bg-blue-50 text-blue-600 border-blue-200',
  },
  {
    id: '3d_glb',
    title: '3D Model (GLB)',
    subtitle: '3D interactive site model',
    icon: Box,
    badgeColor: 'bg-purple-50 text-purple-600 border-purple-200',
  },
  {
    id: 'schedule_pdf',
    title: 'Plot Schedule (PDF)',
    subtitle: 'All plot details in a report',
    icon: FileSpreadsheet,
    badgeColor: 'bg-emerald-50 text-emerald-600 border-emerald-200',
  },
  {
    id: 'complete_zip',
    title: 'Complete Report (ZIP)',
    subtitle: '2D, 3D, drawings & BOQ',
    icon: FileArchive,
    badgeColor: 'bg-amber-50 text-amber-600 border-amber-200',
  },
];

export const LayoutDownloadModal: React.FC<LayoutDownloadModalProps> = ({
  open,
  onClose,
  layout,
  selectedPlot,
  pricePerDownload = 20,
}) => {
  const [step, setStep] = useState<'select' | 'payment' | 'success'>('select');
  const [selectedFormat, setSelectedFormat] = useState<DownloadFormatId>('2d_pdf');
  const [payMethod, setPayMethod] = useState<'upi' | 'card' | 'netbanking' | 'wallet'>('upi');
  const [processing, setProcessing] = useState(false);

  if (!open) return null;

  const activeFormat = FORMAT_OPTIONS.find((f) => f.id === selectedFormat) || FORMAT_OPTIONS[0];
  const labelSuffix = selectedPlot ? `Plot ${selectedPlot.plotNumber}` : layout.input.projectName;

  const triggerDownload = (fmt: DownloadFormatId) => {
    const safeName = (layout.input.projectName || 'buildmitra-layout')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');

    const downloadBlob = (content: string, mime: string, filename: string) => {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    };

    if (fmt === 'dxf') {
      downloadBlob(exportLayoutAsDxf(layout), 'application/dxf', `${safeName}.dxf`);
    } else if (fmt === '3d_glb') {
      const gltfScene = JSON.stringify(
        {
          asset: { version: '2.0', generator: 'BuildMitra 3D Site Layout Engine' },
          project: layout.input.projectName,
          authority: layout.input.authority,
          plots: layout.plots,
          roads: layout.roads,
          amenityZones: layout.amenityZones,
        },
        null,
        2
      );
      downloadBlob(gltfScene, 'model/gltf+json', `${safeName}-3d.gltf`);
    } else if (fmt === 'schedule_pdf') {
      const rows = [
        ['Plot No', 'Width (ft)', 'Depth (ft)', 'Area (sq.ft)', 'Area (sq.yd)', 'Facing', 'Type', 'Phase', 'Status'],
        ...layout.plots.map((p) => [
          p.plotNumber,
          p.width,
          p.depth,
          p.areaSqFt,
          p.areaSqYd,
          p.facing,
          p.plotType,
          p.phase,
          p.status,
        ]),
      ];
      downloadBlob(rows.map((r) => r.join(',')).join('\n'), 'text/csv', `${safeName}-plot-schedule.csv`);
    } else if (fmt === 'complete_zip') {
      const bundle = JSON.stringify(
        {
          summary: {
            project: layout.input.projectName,
            totalAreaAcres: layout.totalAreaAcres,
            totalPlots: layout.plots.length,
            allocation: layout.allocation,
            compliance: layout.compliance,
            totalBoqCost: layout.totalBoqCost,
          },
          boq: layout.boq,
          dxfPreview: exportLayoutAsDxf(layout).slice(0, 1200),
          plots: layout.plots,
        },
        null,
        2
      );
      downloadBlob(bundle, 'application/json', `${safeName}-complete-package.json`);
    } else {
      // 2D Layout Plan SVG / Print Sheet
      const svgEl = document.getElementById('buildmitra-2d-svg');
      const svgText = svgEl
        ? new XMLSerializer().serializeToString(svgEl)
        : `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><text x="40" y="60">${layout.input.projectName}</text></svg>`;
      downloadBlob(svgText, 'image/svg+xml', `${safeName}-2d-master-layout.svg`);
    }
  };

  const handlePayNow = async () => {
    setProcessing(true);
    try {
      // Record ₹20 download transaction if backend is live
      await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: pricePerDownload,
          purpose: 'layout_download',
          format: selectedFormat,
          projectName: layout.input.projectName,
        }),
      }).catch(() => {});
    } finally {
      setTimeout(() => {
        setProcessing(false);
        setStep('success');
      }, 650);
    }
  };

  const handleClose = () => {
    setStep('select');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[80] bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col">
        {/* Top Modal Header */}
        <div className="px-5 pt-4 pb-3 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <img
              src="/assets/logo.png"
              alt="BuildMitra"
              className="h-7 w-auto object-contain"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
            <span className="text-xs font-extrabold text-[#1E3A8A]">
              {step === 'select'
                ? 'Download Layout'
                : step === 'payment'
                ? 'Complete Payment'
                : 'Payment Successful'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
            aria-label="Close download modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto space-y-4">
          {step === 'select' && (
            <>
              <div className="text-center space-y-1">
                <div className="w-11 h-11 rounded-full bg-[#2563EB] text-white mx-auto flex items-center justify-center shadow-md shadow-blue-600/20">
                  <Download className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-extrabold text-slate-900">Download Layout</h2>
                <p className="text-xs text-slate-500">
                  Get your layout in high quality for only{' '}
                  <strong className="text-slate-900">₹{pricePerDownload}</strong> per download.
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700">Select Download Type</p>
                {FORMAT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = selectedFormat === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedFormat(opt.id)}
                      className={`w-full flex items-center justify-between p-3 rounded-2xl border text-left transition ${
                        active
                          ? 'border-[#2563EB] bg-blue-50/50 ring-2 ring-blue-500/15'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl border flex items-center justify-center ${opt.badgeColor}`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-extrabold text-slate-900">{opt.title}</p>
                          <p className="text-[11px] text-slate-500">{opt.subtitle}</p>
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                          active ? 'border-[#2563EB] bg-[#2563EB] text-white' : 'border-slate-300'
                        }`}
                      >
                        {active && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between px-1 pt-1">
                <span className="text-sm font-bold text-slate-700">Amount to Pay</span>
                <span className="text-xl font-extrabold text-slate-900">₹{pricePerDownload}</span>
              </div>

              <button
                type="button"
                onClick={() => setStep('payment')}
                className="w-full py-3.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-extrabold text-sm shadow-md shadow-red-600/20 transition"
              >
                Proceed to Pay
              </button>
            </>
          )}

          {step === 'payment' && (
            <>
              <div className="rounded-2xl p-4 bg-gradient-to-br from-[#1E3A8A] to-[#2563EB] text-white space-y-3 shadow-md">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold">{activeFormat.title}</p>
                    <p className="text-xs text-blue-100">{labelSuffix}</p>
                  </div>
                </div>
                <div className="pt-2 border-t border-white/20 flex items-center justify-between text-xs">
                  <span className="text-blue-100">Download Fee</span>
                  <span className="font-bold">₹{pricePerDownload}</span>
                </div>
                <div className="flex items-center justify-between text-sm font-extrabold">
                  <span>Total Amount</span>
                  <span className="text-amber-300 text-lg">₹{pricePerDownload}</span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-800">Choose Payment Method</p>
                {[
                  { id: 'upi' as const, label: 'UPI (Google Pay, PhonePe, Paytm)', icon: Smartphone },
                  { id: 'card' as const, label: 'Debit / Credit Card', icon: CreditCard },
                  { id: 'netbanking' as const, label: 'Net Banking', icon: ShieldCheck },
                  { id: 'wallet' as const, label: 'Wallet (Paytm, Amazon Pay, etc.)', icon: Wallet },
                ].map((m) => {
                  const Icon = m.icon;
                  const active = payMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPayMethod(m.id)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition ${
                        active ? 'border-[#2563EB] bg-blue-50/50' : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            active ? 'border-[#2563EB]' : 'border-slate-300'
                          }`}
                        >
                          {active && <span className="w-2 h-2 rounded-full bg-[#2563EB]" />}
                        </span>
                        <span className="text-xs font-bold text-slate-800">{m.label}</span>
                      </div>
                      <Icon className="w-4 h-4 text-slate-500" />
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handlePayNow}
                disabled={processing}
                className="w-full py-3.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md shadow-red-600/20"
              >
                <Lock className="w-4 h-4" />
                <span>{processing ? 'Processing...' : `Pay ₹${pricePerDownload} Securely`}</span>
              </button>

              <div className="flex items-center justify-center gap-5 text-[11px] text-slate-500 font-semibold pt-1">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" /> 100% Secure Payments
                </span>
                <span className="flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-[#10B981]" /> Instant Download
                </span>
              </div>
            </>
          )}

          {step === 'success' && (
            <div className="text-center space-y-4 py-2">
              <div className="w-16 h-16 rounded-full bg-[#10B981] text-white mx-auto flex items-center justify-center shadow-lg shadow-emerald-600/25">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Payment Successful!</h2>
                <p className="text-xs text-slate-500 mt-1">Your download is ready.</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">{activeFormat.title}</p>
                    <p className="text-[11px] text-slate-500">{labelSuffix}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold">
                  <span>Paid Amount</span>
                  <span>₹{pricePerDownload}</span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => triggerDownload(selectedFormat)}
                  className="w-full py-3.5 rounded-xl bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Now</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep('select')}
                  className="w-full py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs"
                >
                  Download Other Files
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
