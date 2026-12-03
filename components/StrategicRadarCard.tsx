import React from 'react';
import type { FormState, Mode } from '../services/geminiService';

interface StrategicRadarCardProps {
  formState: FormState;
  results: Record<Mode, any | null>;
  activeMode: Mode;
  onSelectMode: (mode: Mode) => void;
  activePreset: string;
}

const AXES: { mode: Mode; label: string; angleDeg: number }[] = [
  { mode: 'brief', label: 'Brief', angleDeg: -90 },
  { mode: 'persona', label: 'Persona', angleDeg: -30 },
  { mode: 'campaign', label: 'Campaign', angleDeg: 30 },
  { mode: 'script', label: 'Script', angleDeg: 90 },
  { mode: 'email', label: 'Email', angleDeg: 150 },
  { mode: 'brandGuide', label: 'Brand', angleDeg: 210 },
];

function computeScore(mode: Mode, formState: FormState, results: Record<Mode, any | null>): number {
  if (results[mode]) return 1;
  const data = formState[mode] as Record<string, unknown>;
  const values = Object.values(data);
  if (values.length === 0) return 0.18;
  const filled = values.filter((v) =>
    Array.isArray(v) ? v.length > 0 : String(v ?? '').trim().length > 0
  ).length;
  return Math.max(0.18, Math.min(0.82, 0.18 + (filled / values.length) * 0.64));
}

const StrategicRadarCard: React.FC<StrategicRadarCardProps> = ({
  formState,
  results,
  activeMode,
  onSelectMode,
  activePreset,
}) => {
  const cx = 110;
  const cy = 96;
  const maxR = 62;

  const scores = AXES.map((axis) => computeScore(axis.mode, formState, results));
  const completedModules = AXES.filter((axis) => Boolean(results[axis.mode])).length;
  const readinessPct = Math.round((scores.reduce((acc, s) => acc + s, 0) / scores.length) * 100);

  const polygonPoints = AXES.map((axis, idx) => {
    const rad = (axis.angleDeg * Math.PI) / 180;
    const r = maxR * scores[idx];
    return `${(cx + r * Math.cos(rad)).toFixed(1)},${(cy + r * Math.sin(rad)).toFixed(1)}`;
  }).join(' ');

  return (
    <section
      aria-label="Strategic Readiness Radar"
      className="bg-primary border border-border-color rounded-xl p-4 shadow-lg"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-accent-cyan">
            Strategic Radar · {activePreset}
          </span>
          <h2 className="text-sm font-bold text-text-primary">
            Mission Readiness: {readinessPct}%
          </h2>
        </div>
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-surface-elevated border border-border-color text-secondary">
          {completedModules}/6 Dossiers Ready
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        <div className="sm:col-span-6 flex justify-center">
          <svg
            viewBox="0 0 220 192"
            className="w-full max-w-[220px] h-auto"
            role="img"
            aria-label={`Strategic Radar showing ${readinessPct}% campaign readiness across 6 modules`}
          >
            {[0.33, 0.66, 1].map((ring) => (
              <polygon
                key={ring}
                points={AXES.map((axis) => {
                  const rad = (axis.angleDeg * Math.PI) / 180;
                  const r = maxR * ring;
                  return `${(cx + r * Math.cos(rad)).toFixed(1)},${(cy + r * Math.sin(rad)).toFixed(1)}`;
                }).join(' ')}
                fill="none"
                stroke="#263248"
                strokeWidth="1"
              />
            ))}
            {AXES.map((axis) => {
              const rad = (axis.angleDeg * Math.PI) / 180;
              const x2 = cx + maxR * Math.cos(rad);
              const y2 = cy + maxR * Math.sin(rad);
              const lx = cx + (maxR + 17) * Math.cos(rad);
              const ly = cy + (maxR + 15) * Math.sin(rad);
              const isCurrent = axis.mode === activeMode;
              return (
                <g key={axis.mode}>
                  <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="#263248" strokeWidth="1" />
                  <text
                    x={lx}
                    y={ly}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="9.5"
                    fontWeight={isCurrent ? '700' : '600'}
                    fill={isCurrent ? '#F59E0B' : '#CBD5E1'}
                  >
                    {axis.label}
                  </text>
                </g>
              );
            })}
            <polygon
              points={polygonPoints}
              fill="rgba(34, 211, 238, 0.18)"
              stroke="#22D3EE"
              strokeWidth="2"
            />
            {AXES.map((axis, idx) => {
              const rad = (axis.angleDeg * Math.PI) / 180;
              const r = maxR * scores[idx];
              const px = cx + r * Math.cos(rad);
              const py = cy + r * Math.sin(rad);
              const done = Boolean(results[axis.mode]);
              return (
                <circle
                  key={axis.mode}
                  cx={px}
                  cy={py}
                  r={axis.mode === activeMode ? 4.5 : 3.2}
                  fill={done ? '#F59E0B' : '#22D3EE'}
                  stroke="#090D16"
                  strokeWidth="1.2"
                />
              );
            })}
          </svg>
        </div>

        <div className="sm:col-span-6 grid grid-cols-2 gap-1.5">
          {AXES.map((axis, idx) => {
            const pct = Math.round(scores[idx] * 100);
            const isDone = Boolean(results[axis.mode]);
            const isSelected = axis.mode === activeMode;
            return (
              <button
                key={axis.mode}
                type="button"
                onClick={() => onSelectMode(axis.mode)}
                className={`text-left px-2.5 py-2 rounded-lg border transition-colors ${
                  isSelected
                    ? 'bg-surface-elevated border-secondary text-text-primary'
                    : 'bg-background/70 border-border-color text-text-secondary hover:border-accent-cyan/60 hover:text-text-primary'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                  <span>{axis.label}</span>
                  <span className={isDone ? 'text-secondary' : 'text-accent-cyan'}>
                    {isDone ? 'READY' : `${pct}%`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default StrategicRadarCard;
