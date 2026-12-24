import React, { useEffect, useRef, useState } from 'react';
import {
  Compass,
  Eye,
  Maximize2,
  Moon,
  Navigation,
  RotateCcw,
  RotateCw,
  Sun,
  Sunset,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { GeneratedLayoutResult, GeneratedPlot, LightingMode } from '../../data/layoutEngineData';

interface Viewer2DProps {
  layout: GeneratedLayoutResult;
  selectedPlotId?: string | null;
  onSelectPlot: (plot: GeneratedPlot) => void;
  showInfraLayer?: boolean;
  colorByPhase?: boolean;
}

export const SiteLayout2DViewer: React.FC<Viewer2DProps> = ({
  layout,
  selectedPlotId,
  onSelectPlot,
  showInfraLayer = false,
  colorByPhase = false,
}) => {
  const [zoom, setZoom] = useState(1);
  const pad = 42;
  const vbW = layout.boundingWidth + pad * 2;
  const vbH = layout.boundingHeight + pad * 2;

  const polygonPoints = layout.vertices.map((v) => `${v.x + pad},${v.y + pad}`).join(' ');

  const getPlotFill = (plot: GeneratedPlot) => {
    if (selectedPlotId === plot.id) return '#2563EB';
    if (colorByPhase) {
      if (plot.phase === 'Phase 1') return '#bbf7d0';
      if (plot.phase === 'Phase 2') return '#bae6fd';
      return '#fde68a';
    }
    if (plot.plotType === 'Corner') return '#fef08a';
    if (plot.width >= 40) return '#bae6fd';
    return '#dcfce7';
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
      {/* Toolbar */}
      <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-md bg-[#1E3A8A] text-white text-[10px] font-bold uppercase tracking-wider">
            2D CAD Plan
          </span>
          <span className="text-xs font-semibold text-slate-600">
            {layout.plots.length} Plots · {layout.totalAreaAcres} Acres ({layout.input.authority})
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
            className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-bold text-slate-700 min-w-[42px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
            className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive SVG Canvas */}
      <div className="relative overflow-auto bg-[#f8fafc] p-2 max-h-[480px]">
        <svg
          id="buildmitra-2d-svg"
          viewBox={`0 0 ${vbW} ${vbH}`}
          style={{ width: `${zoom * 100}%`, minWidth: '100%' }}
          className="h-auto select-none"
        >
          {/* Grid background */}
          <defs>
            <pattern id="cad-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e2e8f0" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width={vbW} height={vbH} fill="url(#cad-grid)" />

          {/* Site Boundary Polygon */}
          <polygon
            points={polygonPoints}
            fill="#f0fdf4"
            stroke="#0f172a"
            strokeWidth="2.5"
          />

          {/* Boundary Vertex Labels */}
          {layout.vertices.map((v, i) => {
            const next = layout.vertices[(i + 1) % layout.vertices.length];
            const midX = (v.x + next.x) / 2 + pad;
            const midY = (v.y + next.y) / 2 + pad;
            const segLen = Math.round(Math.hypot(next.x - v.x, next.y - v.y));
            return (
              <g key={v.label}>
                <circle cx={v.x + pad} cy={v.y + pad} r="4" fill="#16a34a" stroke="#fff" strokeWidth="1.2" />
                <text
                  x={v.x + pad - 10}
                  y={v.y + pad - 6}
                  fontSize="10"
                  fontWeight="800"
                  fill="#0f172a"
                >
                  {v.label}
                </text>
                <text
                  x={midX}
                  y={midY - 4}
                  fontSize="8"
                  fontWeight="700"
                  fill="#334155"
                  textAnchor="middle"
                >
                  {segLen} ft
                </text>
              </g>
            );
          })}

          {/* Roads */}
          {layout.roads.map((r) => (
            <g key={r.id}>
              <rect
                x={r.x + pad}
                y={r.y + pad}
                width={r.width}
                height={r.height}
                fill="#475569"
              />
              {r.width > r.height ? (
                <line
                  x1={r.x + pad + 4}
                  y1={r.y + pad + r.height / 2}
                  x2={r.x + pad + r.width - 4}
                  y2={r.y + pad + r.height / 2}
                  stroke="#e2e8f0"
                  strokeWidth="1"
                  strokeDasharray="6 5"
                />
              ) : (
                <line
                  x1={r.x + pad + r.width / 2}
                  y1={r.y + pad + 4}
                  x2={r.x + pad + r.width / 2}
                  y2={r.y + pad + r.height - 4}
                  stroke="#e2e8f0"
                  strokeWidth="1"
                  strokeDasharray="6 5"
                />
              )}
              <text
                x={r.x + pad + r.width / 2}
                y={r.y + pad + r.height / 2 + 2}
                fontSize="6.5"
                fontWeight="700"
                fill="#f8fafc"
                textAnchor="middle"
              >
                {r.label}
              </text>
            </g>
          ))}

          {/* Amenities & Parks */}
          {layout.amenityZones.map((z) => (
            <g key={z.id}>
              <rect
                x={z.x + pad}
                y={z.y + pad}
                width={z.width}
                height={z.height}
                rx="4"
                fill={z.type === 'park' ? '#4ade80' : z.type === 'clubhouse' ? '#c084fc' : '#fbbf24'}
                fillOpacity="0.45"
                stroke={z.type === 'park' ? '#15803d' : '#6b21a8'}
                strokeWidth="1.2"
              />
              <text
                x={z.x + pad + z.width / 2}
                y={z.y + pad + z.height / 2}
                fontSize="7"
                fontWeight="800"
                fill="#0f172a"
                textAnchor="middle"
              >
                {z.name.split(' ')[0]}
              </text>
            </g>
          ))}

          {/* Plots */}
          {layout.plots.map((p) => {
            const isSel = selectedPlotId === p.id;
            return (
              <g
                key={p.id}
                onClick={() => onSelectPlot(p)}
                className="cursor-pointer"
              >
                <rect
                  x={p.x + pad}
                  y={p.y + pad}
                  width={p.width}
                  height={p.depth}
                  fill={getPlotFill(p)}
                  stroke={isSel ? '#1d4ed8' : '#166534'}
                  strokeWidth={isSel ? '2' : '0.9'}
                  rx="1.5"
                />
                <text
                  x={p.x + pad + p.width / 2}
                  y={p.y + pad + p.depth / 2 - 2}
                  fontSize="6.5"
                  fontWeight="800"
                  fill={isSel ? '#ffffff' : '#0f172a'}
                  textAnchor="middle"
                >
                  {p.plotNumber}
                </text>
                <text
                  x={p.x + pad + p.width / 2}
                  y={p.y + pad + p.depth / 2 + 6}
                  fontSize="4.8"
                  fontWeight="600"
                  fill={isSel ? '#dbeafe' : '#475569'}
                  textAnchor="middle"
                >
                  {p.width}×{p.depth}
                </text>
              </g>
            );
          })}

          {/* Optional Infrastructure Lines (Water / UGD / Electrical) */}
          {showInfraLayer &&
            layout.roads.map((r) => (
              <g key={`infra-${r.id}`}>
                <line
                  x1={r.x + pad + 3}
                  y1={r.y + pad + 3}
                  x2={r.x + pad + (r.width > r.height ? r.width - 3 : 3)}
                  y2={r.y + pad + (r.width > r.height ? 3 : r.height - 3)}
                  stroke="#0284c7"
                  strokeWidth="1.5"
                  strokeDasharray="3 2"
                />
                <line
                  x1={r.x + pad + r.width - 3}
                  y1={r.y + pad + r.height - 3}
                  x2={r.x + pad + (r.width > r.height ? 3 : r.width - 3)}
                  y2={r.y + pad + (r.width > r.height ? r.height - 3 : 3)}
                  stroke="#ea580c"
                  strokeWidth="1.2"
                  strokeDasharray="2 2"
                />
              </g>
            ))}

          {/* Compass Rose */}
          <g transform={`translate(${vbW - 26}, 26)`}>
            <circle r="13" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
            <polygon points="0,-10 3,0 0,-2 -3,0" fill="#dc2626" />
            <polygon points="0,10 3,0 0,2 -3,0" fill="#334155" />
            <text y="-14" fontSize="7" fontWeight="800" fill="#0f172a" textAnchor="middle">
              N
            </text>
          </g>
        </svg>
      </div>

      {/* Legend */}
      <div className="px-3.5 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-700">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-[#dcfce7] border border-[#166534]" /> Standard Plot
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-[#fef08a] border border-[#166534]" /> Corner Plot
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-[#bae6fd] border border-[#166534]" /> Large (40×60)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-[#4ade80]/60 border border-[#15803d]" /> Park
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-[#475569]" /> Roads ({layout.input.mainRoadWidth}/{layout.input.internalRoadWidth} ft)
        </span>
        {showInfraLayer && (
          <>
            <span className="flex items-center gap-1.5 text-[#0284c7]">--- Water / UGD</span>
            <span className="flex items-center gap-1.5 text-[#ea580c]">--- Electrical</span>
          </>
        )}
        <span className="ml-auto text-[10px] text-slate-400">Tap any plot to inspect / edit</span>
      </div>
    </div>
  );
};

interface Viewer3DProps {
  layout: GeneratedLayoutResult;
  selectedPlotId?: string | null;
  onSelectPlot: (plot: GeneratedPlot) => void;
  walkthroughActive?: boolean;
}

export const SiteLayout3DViewer: React.FC<Viewer3DProps> = ({
  layout,
  selectedPlotId,
  onSelectPlot,
  walkthroughActive = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [yaw, setYaw] = useState(0.62);
  const [pitch, setPitch] = useState(0.65);
  const [zoom, setZoom] = useState(1.0);
  const [lighting, setLighting] = useState<LightingMode>(layout.input.lighting || 'Day');
  const [viewMode, setViewMode] = useState<'birds_eye' | 'top' | 'front' | 'street'>(
    walkthroughActive ? 'street' : 'birds_eye'
  );
  const draggingRef = useRef<{ active: boolean; x: number; y: number; moved: boolean }>({
    active: false,
    x: 0,
    y: 0,
    moved: false,
  });
  const plotHitBoxesRef = useRef<{ plot: GeneratedPlot; cx: number; cy: number; r: number }[]>([]);

  useEffect(() => {
    if (viewMode === 'birds_eye') {
      setYaw(0.62);
      setPitch(0.65);
      setZoom(1.0);
    } else if (viewMode === 'top') {
      setYaw(0);
      setPitch(1.35);
      setZoom(1.05);
    } else if (viewMode === 'front') {
      setYaw(0.05);
      setPitch(0.32);
      setZoom(1.15);
    } else if (viewMode === 'street') {
      setYaw(0.15);
      setPitch(0.2);
      setZoom(1.65);
    }
  }, [viewMode]);

  useEffect(() => {
    if (!walkthroughActive) return;
    setViewMode('street');
    const timer = setInterval(() => {
      setYaw((prev) => prev + 0.012);
    }, 50);
    return () => clearInterval(timer);
  }, [walkthroughActive]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const cx0 = layout.boundingWidth / 2;
    const cy0 = layout.boundingHeight / 2;
    const scale = (Math.min(W, H) / Math.max(layout.boundingWidth, layout.boundingHeight)) * 0.72 * zoom;

    const project = (wx: number, wy: number, wz: number) => {
      const dx = wx - cx0;
      const dy = wy - cy0;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const rx = dx * cosY - dy * sinY;
      const ry = dx * sinY + dy * cosY;

      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      const sy = ry * sinP - wz * cosP;
      return {
        x: W / 2 + rx * scale,
        y: H / 2 + sy * scale,
      };
    };

    // Sky Background by lighting mode
    const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
    if (lighting === 'Night') {
      skyGrad.addColorStop(0, '#0f172a');
      skyGrad.addColorStop(1, '#1e293b');
    } else if (lighting === 'Sunset') {
      skyGrad.addColorStop(0, '#fb923c');
      skyGrad.addColorStop(0.55, '#fde68a');
      skyGrad.addColorStop(1, '#fef3c7');
    } else {
      skyGrad.addColorStop(0, '#bae6fd');
      skyGrad.addColorStop(1, '#ecfdf5');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, H);

    // Draw Site Base Slab
    ctx.beginPath();
    layout.vertices.forEach((v, idx) => {
      const pt = project(v.x, v.y, 0);
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.closePath();
    ctx.fillStyle = lighting === 'Night' ? '#14532d' : '#86efac';
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw Roads
    layout.roads.forEach((r) => {
      const p1 = project(r.x, r.y, 0.5);
      const p2 = project(r.x + r.width, r.y, 0.5);
      const p3 = project(r.x + r.width, r.y + r.height, 0.5);
      const p4 = project(r.x, r.y + r.height, 0.5);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.lineTo(p4.x, p4.y);
      ctx.closePath();
      ctx.fillStyle = lighting === 'Night' ? '#1e293b' : '#334155';
      ctx.fill();

      // Road center divider
      ctx.beginPath();
      if (r.width > r.height) {
        const m1 = project(r.x + 6, r.y + r.height / 2, 0.8);
        const m2 = project(r.x + r.width - 6, r.y + r.height / 2, 0.8);
        ctx.moveTo(m1.x, m1.y);
        ctx.lineTo(m2.x, m2.y);
      } else {
        const m1 = project(r.x + r.width / 2, r.y + 6, 0.8);
        const m2 = project(r.x + r.width / 2, r.y + r.height - 6, 0.8);
        ctx.moveTo(m1.x, m1.y);
        ctx.lineTo(m2.x, m2.y);
      }
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    });

    // Draw Amenity Zones (Parks & Clubhouse 3D volume)
    layout.amenityZones.forEach((z) => {
      const p1 = project(z.x, z.y, 1);
      const p2 = project(z.x + z.width, z.y, 1);
      const p3 = project(z.x + z.width, z.y + z.height, 1);
      const p4 = project(z.x, z.y + z.height, 1);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.lineTo(p4.x, p4.y);
      ctx.closePath();
      ctx.fillStyle = z.type === 'park' ? '#22c55e' : '#a855f7';
      ctx.fill();

      if (z.type === 'clubhouse') {
        const h = 18;
        const t1 = project(z.x + 8, z.y + 8, h);
        const t2 = project(z.x + z.width - 8, z.y + 8, h);
        const t3 = project(z.x + z.width - 8, z.y + z.height - 8, h);
        const t4 = project(z.x + 8, z.y + z.height - 8, h);
        ctx.beginPath();
        ctx.moveTo(t1.x, t1.y);
        ctx.lineTo(t2.x, t2.y);
        ctx.lineTo(t3.x, t3.y);
        ctx.lineTo(t4.x, t4.y);
        ctx.closePath();
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });

    // Draw Plots + Optional 3D Villa Blocks + Hit-test boxes
    const hits: { plot: GeneratedPlot; cx: number; cy: number; r: number }[] = [];
    layout.plots.forEach((p) => {
      const p1 = project(p.x, p.y, 1);
      const p2 = project(p.x + p.width, p.y, 1);
      const p3 = project(p.x + p.width, p.y + p.depth, 1);
      const p4 = project(p.x, p.y + p.depth, 1);
      const isSel = selectedPlotId === p.id;

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.lineTo(p4.x, p4.y);
      ctx.closePath();
      ctx.fillStyle = isSel ? '#2563eb' : lighting === 'Night' ? '#166534' : '#4ade80';
      ctx.fill();
      ctx.strokeStyle = isSel ? '#ffffff' : '#14532d';
      ctx.lineWidth = isSel ? 2.2 : 0.9;
      ctx.stroke();

      const center = project(p.x + p.width / 2, p.y + p.depth / 2, 1.5);
      hits.push({ plot: p, cx: center.x, cy: center.y, r: Math.max(10, (p.width * scale) / 2.2) });

      // Optional 3D Villa volume
      if (layout.input.showBuildings && p.hasVilla) {
        const vh = layout.input.floors === 'G+2' ? 16 : layout.input.floors === 'G+1' ? 12 : 8;
        const padB = 5;
        const b1 = project(p.x + padB, p.y + padB, 1);
        const b2 = project(p.x + p.width - padB, p.y + padB, 1);
        const b3 = project(p.x + p.width - padB, p.y + p.depth - padB, 1);
        const b4 = project(p.x + padB, p.y + p.depth - padB, 1);
        const t1 = project(p.x + padB, p.y + padB, vh);
        const t2 = project(p.x + p.width - padB, p.y + padB, vh);
        const t3 = project(p.x + p.width - padB, p.y + p.depth - padB, vh);
        const t4 = project(p.x + padB, p.y + p.depth - padB, vh);

        // Front/side walls
        ctx.fillStyle = lighting === 'Night' ? '#cbd5e1' : '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(b4.x, b4.y);
        ctx.lineTo(b3.x, b3.y);
        ctx.lineTo(t3.x, t3.y);
        ctx.lineTo(t4.x, t4.y);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = lighting === 'Night' ? '#94a3b8' : '#cbd5e1';
        ctx.beginPath();
        ctx.moveTo(b2.x, b2.y);
        ctx.lineTo(b3.x, b3.y);
        ctx.lineTo(t3.x, t3.y);
        ctx.lineTo(t2.x, t2.y);
        ctx.closePath();
        ctx.fill();

        // Roof
        ctx.fillStyle = isSel ? '#60a5fa' : '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(t1.x, t1.y);
        ctx.lineTo(t2.x, t2.y);
        ctx.lineTo(t3.x, t3.y);
        ctx.lineTo(t4.x, t4.y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }

      // Plot number label
      if (zoom >= 0.9) {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.plotNumber, center.x, center.y + 3);
      }
    });
    plotHitBoxesRef.current = hits;

    // Entrance Arch on Main Road South entry
    const mainRoad = layout.roads.find((r) => r.isMain);
    if (mainRoad) {
      const a1 = project(mainRoad.x - 4, layout.boundingHeight - 6, 22);
      const a2 = project(mainRoad.x + mainRoad.width + 4, layout.boundingHeight - 6, 22);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(a1.x, a1.y);
      ctx.lineTo(a2.x, a2.y);
      ctx.stroke();
    }

    // Avenue Trees & Streetlights
    if (layout.input.avenuePlantation && mainRoad) {
      for (let ty = 20; ty < layout.boundingHeight - 20; ty += 38) {
        const treePt = project(mainRoad.x - 3, ty, 8);
        ctx.beginPath();
        ctx.arc(treePt.x, treePt.y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = lighting === 'Night' ? '#15803d' : '#16a34a';
        ctx.fill();
        if (lighting === 'Night') {
          const lamp = project(mainRoad.x + mainRoad.width + 2, ty, 11);
          ctx.beginPath();
          ctx.arc(lamp.x, lamp.y, 4, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(253, 224, 71, 0.85)';
          ctx.fill();
        }
      }
    }
  }, [layout, yaw, pitch, zoom, lighting, selectedPlotId]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    draggingRef.current = { active: true, x: e.clientX, y: e.clientY, moved: false };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.x;
    const dy = e.clientY - draggingRef.current.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) draggingRef.current.moved = true;
    setYaw((prev) => prev + dx * 0.008);
    setPitch((prev) => Math.max(0.15, Math.min(1.4, prev + dy * 0.006)));
    draggingRef.current.x = e.clientX;
    draggingRef.current.y = e.clientY;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasMoved = draggingRef.current.moved;
    draggingRef.current.active = false;
    if (wasMoved || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * canvasRef.current.width;
    const cy = ((e.clientY - rect.top) / rect.height) * canvasRef.current.height;
    const hit = plotHitBoxesRef.current.find((h) => Math.hypot(h.cx - cx, h.cy - cy) <= h.r);
    if (hit) onSelectPlot(hit.plot);
  };

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-lg text-white">
      {/* 3D Controls Header */}
      <div className="px-3.5 py-2.5 bg-slate-950/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              { id: 'birds_eye', label: "Bird's-Eye" },
              { id: 'top', label: 'Top' },
              { id: 'front', label: 'Front' },
              { id: 'street', label: 'Street View' },
            ] as const
          ).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setViewMode(preset.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                viewMode === preset.id
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {(
            [
              { mode: 'Day' as const, icon: Sun },
              { mode: 'Sunset' as const, icon: Sunset },
              { mode: 'Night' as const, icon: Moon },
            ] as const
          ).map((l) => {
            const Icon = l.icon;
            return (
              <button
                key={l.mode}
                type="button"
                onClick={() => setLighting(l.mode)}
                className={`p-1.5 rounded-lg text-xs flex items-center gap-1 transition ${
                  lighting === l.mode
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
                title={`${l.mode} Lighting`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setYaw((y) => y + 0.45)}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700"
            title="Rotate 360°"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.2, z + 0.15))}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, z - 0.15))}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive 3D Canvas */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          id="buildmitra-3d-canvas"
          width={760}
          height={420}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            draggingRef.current.active = false;
          }}
          className="w-full h-[280px] sm:h-[380px] cursor-grab active:cursor-grabbing touch-none block"
        />
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-950/70 backdrop-blur-xs border border-white/15 text-[10px] font-bold flex items-center gap-1">
          <Eye className="w-3 h-3 text-blue-400" />
          Interactive 3D • Drag to Rotate 360° • Tap Plot
        </span>
        <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-slate-950/70 text-[10px] font-semibold text-slate-300 flex items-center gap-1">
          <Compass className="w-3 h-3 text-amber-400" />
          {lighting} Mode • {layout.input.floors} {layout.input.buildingType}
        </span>
      </div>
    </div>
  );
};
