import React from 'react';

export interface AreaChartPoint {
  label: string;
  value: number;
}

export const AreaLineChart: React.FC<{
  points: AreaChartPoint[];
  height?: number;
  strokeColor?: string;
  fillId?: string;
  yPrefix?: string;
  ySuffix?: string;
  maxVal?: number;
}> = ({
  points,
  height = 175,
  strokeColor = '#0E9F9E',
  fillId = 'tealAreaGrad',
  yPrefix = '₹ ',
  ySuffix = '',
  maxVal
}) => {
  const width = 560;
  const padL = 48;
  const padR = 16;
  const padT = 14;
  const padB = 26;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const computedMax = maxVal || Math.max(...points.map(p => p.value), 1) * 1.18;
  const coords = points.map((p, i) => {
    const x = padL + (i / Math.max(points.length - 1, 1)) * chartW;
    const y = padT + chartH - (p.value / computedMax) * chartH;
    return { x, y, ...p };
  });

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1]?.x.toFixed(1)} ${(padT + chartH).toFixed(1)} L ${coords[0]?.x.toFixed(1)} ${(padT + chartH).toFixed(1)} Z`;

  const gridTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="w-full overflow-hidden">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto select-none">
        <defs>
          <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.32" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {gridTicks.map((t, idx) => {
          const y = padT + chartH - t * chartH;
          const val = computedMax * t;
          const formatted = val >= 100000
            ? `${(val / 100000).toFixed(1)}L`
            : val >= 1000
              ? `${(val / 1000).toFixed(0)}K`
              : Math.round(val).toString();
          return (
            <g key={idx}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" strokeWidth="1" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#64748B" fontWeight="600">
                {yPrefix}{formatted}{ySuffix}
              </text>
            </g>
          );
        })}

        {coords.length > 1 && <path d={areaPath} fill={`url(#${fillId})`} />}
        {coords.length > 1 && (
          <path d={linePath} fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        )}

        {coords.map((c, idx) => (
          <g key={idx}>
            <circle cx={c.x} cy={c.y} r="3.8" fill="#FFFFFF" stroke={strokeColor} strokeWidth="2.2" />
            {(idx % Math.max(1, Math.floor(coords.length / 6)) === 0 || idx === coords.length - 1) && (
              <text x={c.x} y={height - 6} textAnchor="middle" fontSize="10" fill="#64748B" fontWeight="600">
                {c.label}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
};

export interface DonutSlice {
  label: string;
  value: number;
  displayValue: string;
  percent: string;
  color: string;
}

export const DonutChart: React.FC<{
  slices: DonutSlice[];
  centerTop: string;
  centerBottom?: string;
  size?: number;
}> = ({ slices, centerTop, centerBottom = 'Total', size = 132 }) => {
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const total = Math.max(slices.reduce((acc, s) => acc + s.value, 0), 1);
  let cumulative = 0;

  return (
    <div className="flex items-center gap-4 flex-wrap sm:flex-nowrap">
      <div className="relative shrink-0 mx-auto sm:mx-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
          <circle cx="60" cy="60" r={radius} fill="none" stroke="#F1F5F9" strokeWidth="16" />
          {slices.map((slice, idx) => {
            const dash = (slice.value / total) * circumference;
            const offset = -cumulative;
            cumulative += dash;
            return (
              <circle
                key={idx}
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth="16"
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={offset}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="text-sm font-black text-slate-900 leading-tight">{centerTop}</span>
          {centerBottom && <span className="text-[11px] font-semibold text-slate-500">{centerBottom}</span>}
        </div>
      </div>

      <div className="flex-1 min-w-[160px] space-y-2 text-xs">
        {slices.map((slice, idx) => (
          <div key={idx} className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: slice.color }} />
              <span className="text-slate-700 font-semibold truncate">{slice.label}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-bold text-slate-900">{slice.displayValue}</span>
              <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                {slice.percent}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const MiniSparkline: React.FC<{
  values: number[];
  color?: string;
  width?: number;
  height?: number;
}> = ({ values, color = '#16A34A', width = 96, height = 28 }) => {
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = Math.max(max - min, 1);
  const pts = values.map((v, i) => {
    const x = (i / Math.max(values.length - 1, 1)) * (width - 8) + 4;
    const y = height - 4 - ((v - min) / range) * (height - 8);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="shrink-0">
      <polyline fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={pts.join(' ')} />
      {pts.length > 0 && (() => {
        const last = pts[pts.length - 1].split(',');
        return <circle cx={last[0]} cy={last[1]} r="2.6" fill={color} />;
      })()}
    </svg>
  );
};
