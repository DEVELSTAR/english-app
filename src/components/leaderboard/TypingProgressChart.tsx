import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { LeaderboardTypingResponse } from '../../types/database';
import { Keyboard, Loader2, Calendar } from 'lucide-react';

interface TypingProgressChartProps {
  categoryId?: number;
}

const LINE_COLORS = [
  '#ec4899', // Pink
  '#4f46e5', // Indigo
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#0ea5e9', // Sky
  '#8b5cf6', // Violet
  '#ef4444', // Rose
  '#14b8a6', // Teal
];

function formatCompactCount(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export default function TypingProgressChart({ categoryId }: TypingProgressChartProps) {
  const [days, setDays] = useState<7 | 30>(7);
  const [mode, setMode] = useState<'cumulative' | 'daily'>('cumulative');
  const [history, setHistory] = useState<LeaderboardTypingResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [hiddenUserIds, setHiddenUserIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoading(true);
      try {
        const res = await api.getLeaderboardTypingHistory(days, categoryId);
        if (!cancelled) {
          setHistory(res);
          setActiveIndex(res.dates.length > 0 ? res.dates.length - 1 : null);
        }
      } catch (err) {
        console.error('Failed to load typing history:', err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [days, categoryId]);

  const toggleUser = (userId: number) => {
    setHiddenUserIds((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else if (history && next.size < history.series.length - 1) next.add(userId);
      return next;
    });
  };

  const dates = history?.dates || [];
  const allSeries = history?.series || [];
  const visibleSeries = allSeries.filter((s) => !hiddenUserIds.has(s.id));

  const width = 680;
  const height = 240;
  const padLeft = 44;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const allValues = visibleSeries.flatMap((s) =>
    s.points.map((p) => (mode === 'cumulative' ? p.cumulative : p.daily))
  );
  const rawMax = Math.max(10, ...allValues);
  const yMax = Math.ceil(rawMax / 10) * 10;
  const yTicks = [0, Math.round(yMax / 2), yMax];

  const getX = (idx: number) => {
    if (dates.length <= 1) return padLeft + plotW / 2;
    return padLeft + (idx / (dates.length - 1)) * plotW;
  };

  const getY = (val: number) => {
    return padTop + plotH - (val / yMax) * plotH;
  };

  const selectedIdx = activeIndex !== null && dates[activeIndex] ? activeIndex : dates.length - 1;
  const selectedDateLabel = dates[selectedIdx]?.label || '';

  const daySnapshot = [...visibleSeries]
    .map((s) => {
      const origIdx = allSeries.findIndex((orig) => orig.id === s.id);
      const pt = s.points[selectedIdx];
      return {
        ...s,
        color: LINE_COLORS[origIdx % LINE_COLORS.length],
        value: pt ? (mode === 'cumulative' ? pt.cumulative : pt.daily) : 0,
        daily: pt?.daily || 0,
        cumulative: pt?.cumulative || 0,
      };
    })
    .sort((a, b) => b.value - a.value || b.cumulative - a.cumulative);

  return (
    <section className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-4 sm:p-7 space-y-5">
      {/* Header & Toggles */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-pink-600" />
            <span>Practice Effort: Letters Typed</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Total characters written across Study Notes, Classroom Discussion, and AI Tutor.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200/70">
            <button
              type="button"
              onClick={() => setMode('cumulative')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                mode === 'cumulative'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Total Race
            </button>
            <button
              type="button"
              onClick={() => setMode('daily')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                mode === 'daily'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Daily Letters
            </button>
          </div>

          <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200/70">
            <button
              type="button"
              onClick={() => setDays(7)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                days === 7
                  ? 'bg-brand-600 text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Last 7 Days
            </button>
            <button
              type="button"
              onClick={() => setDays(30)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                days === 30
                  ? 'bg-brand-600 text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Last Month
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="py-16 text-center text-slate-400 flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-pink-600" />
          <span className="text-xs font-semibold">Loading typing effort graph...</span>
        </div>
      ) : allSeries.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-400">
          No typing activity found for this period.
        </div>
      ) : (
        <>
          {/* Interactive Legend */}
          <div className="flex flex-wrap items-center gap-2">
            {allSeries.map((s, idx) => {
              const color = LINE_COLORS[idx % LINE_COLORS.length];
              const isHidden = hiddenUserIds.has(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggleUser(s.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                    isHidden
                      ? 'bg-slate-50 text-slate-400 border-slate-200 opacity-60'
                      : s.is_current_user
                      ? 'bg-brand-50 text-brand-900 border-brand-300'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: isHidden ? '#cbd5e1' : color }}
                  />
                  <span>{s.name}</span>
                  {s.is_current_user && (
                    <span className="text-[9px] font-extrabold text-brand-600">(You)</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Responsive SVG Line Chart */}
          <div className="w-full overflow-hidden">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-auto select-none overflow-visible"
              role="img"
              aria-label="Student typing effort comparison chart"
            >
              {yTicks.map((tick) => {
                const y = getY(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={width - padRight}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeDasharray={tick === 0 ? undefined : '4 4'}
                      strokeWidth={1}
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-400 text-[10px] font-mono font-semibold"
                    >
                      {formatCompactCount(tick)}
                    </text>
                  </g>
                );
              })}

              {selectedIdx >= 0 && dates[selectedIdx] && (
                <line
                  x1={getX(selectedIdx)}
                  y1={padTop}
                  x2={getX(selectedIdx)}
                  y2={padTop + plotH}
                  stroke="#94a3b8"
                  strokeDasharray="3 3"
                  strokeWidth={1.2}
                />
              )}

              {visibleSeries.map((s) => {
                const origIdx = allSeries.findIndex((orig) => orig.id === s.id);
                const color = LINE_COLORS[origIdx % LINE_COLORS.length];
                const pathD = s.points
                  .map((pt, i) => {
                    const x = getX(i);
                    const y = getY(mode === 'cumulative' ? pt.cumulative : pt.daily);
                    return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                  })
                  .join(' ');

                return (
                  <g key={s.id}>
                    <path
                      d={pathD}
                      fill="none"
                      stroke={color}
                      strokeWidth={s.is_current_user ? 3 : 2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={s.is_current_user ? 1 : 0.85}
                    />
                    {s.points.map((pt, i) => {
                      const isSelected = i === selectedIdx;
                      const showDot = days === 7 || isSelected || pt.daily > 0;
                      if (!showDot) return null;
                      return (
                        <circle
                          key={pt.date}
                          cx={getX(i)}
                          cy={getY(mode === 'cumulative' ? pt.cumulative : pt.daily)}
                          r={isSelected ? 5 : s.is_current_user ? 3.5 : 2.5}
                          fill={color}
                          stroke="#ffffff"
                          strokeWidth={1.5}
                        />
                      );
                    })}
                  </g>
                );
              })}

              {dates.map((d, i) => {
                const showLabel =
                  days === 7 || i === 0 || i === dates.length - 1 || i % 5 === 0;
                if (!showLabel) return null;
                return (
                  <text
                    key={d.key}
                    x={getX(i)}
                    y={height - 6}
                    textAnchor="middle"
                    className={`text-[10px] font-mono ${
                      i === selectedIdx ? 'fill-pink-600 font-bold' : 'fill-slate-400'
                    }`}
                  >
                    {d.label}
                  </text>
                );
              })}

              {dates.map((d, i) => {
                const colW = plotW / Math.max(1, dates.length - 1);
                const xStart = Math.max(padLeft, getX(i) - colW / 2);
                return (
                  <rect
                    key={d.key}
                    x={xStart}
                    y={padTop}
                    width={colW}
                    height={plotH}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setActiveIndex(i)}
                    onClick={() => setActiveIndex(i)}
                  />
                );
              })}
            </svg>
          </div>

          {/* Selected Day Breakdown Strip */}
          {selectedDateLabel && (
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-slate-800 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-pink-600" />
                  <span>{selectedDateLabel} Letters Typed</span>
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  Notes + Chat + AI Tutor
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {daySnapshot.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`flex flex-col gap-1 px-3 py-2 rounded-xl border text-xs ${
                      item.is_current_user
                        ? 'bg-brand-50/70 border-brand-200 font-bold'
                        : 'bg-white border-slate-200/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[10px] font-mono font-bold text-slate-400">
                          #{idx + 1}
                        </span>
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate text-slate-800 font-semibold">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 font-mono text-[11px]">
                        <span className="font-black text-slate-900">
                          {item.cumulative.toLocaleString()}
                        </span>
                        {item.daily > 0 && (
                          <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                            +{item.daily.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-[10px] text-slate-400 font-normal flex items-center gap-2 pl-4">
                      <span>Notes: {formatCompactCount(item.breakdown.notes)}</span>
                      <span>•</span>
                      <span>Chat: {formatCompactCount(item.breakdown.comments)}</span>
                      <span>•</span>
                      <span>AI: {formatCompactCount(item.breakdown.ai)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
