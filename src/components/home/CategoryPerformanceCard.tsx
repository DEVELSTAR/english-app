import React from 'react';
import { Link } from 'react-router-dom';
import { CategoryProgress } from '../../types/database';
import { ArrowUpRight, Clock } from 'lucide-react';

interface CategoryPerformanceCardProps {
  progress: CategoryProgress;
  index?: number;
  isLoggedIn: boolean;
}

export default function CategoryPerformanceCard({ progress, index = 0, isLoggedIn }: CategoryPerformanceCardProps) {
  const percentage = progress.percentage || 0;
  const hasDueRevisions = progress.revisions_due_count > 0;
  const hasStages = progress.total_possible_reads > 0;
  const modCode = `MOD-${String(index + 1).padStart(2, '0')}`;

  return (
    <Link
      to={`/lessons?category=${progress.slug}`}
      className={`group holo-card p-5 flex flex-col justify-between hover:-translate-y-1 hover:border-cyan-400/50 dark:hover:border-cyan-400/50 hover:shadow-[0_0_36px_rgba(6,182,212,0.16)] ${
        hasDueRevisions ? 'ring-1 ring-amber-400/40' : ''
      }`}
    >
      {/* Top Telemetry Bar */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500/15 to-indigo-500/15 border border-brand-500/25 dark:border-cyan-400/25 flex items-center justify-center text-xl group-hover:scale-105 group-hover:shadow-[0_0_16px_rgba(6,182,212,0.25)] transition-all">
              {progress.icon || '📚'}
            </div>
            <span className="text-[10px] font-mono font-bold tracking-widest text-slate-400 dark:text-cyan-300/70">
              {modCode}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {isLoggedIn && hasDueRevisions && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                <Clock className="w-2.5 h-2.5 animate-pulse" />
                <span>{progress.revisions_due_count} DUE</span>
              </span>
            )}
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-slate-100/80 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-white/10 tabular-nums">
              {progress.total_lessons} {progress.total_lessons === 1 ? 'UNIT' : 'UNITS'}
            </span>
          </div>
        </div>

        {/* Title & Description */}
        <div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-cyan-300 transition-colors line-clamp-1">
            {progress.name}
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
            {progress.description || 'Interactive speaking lessons and practice material.'}
          </p>
        </div>
      </div>

      {/* Bottom: Luminous Neural Progress & Launch */}
      <div className="pt-4 mt-3 space-y-3">
        {isLoggedIn && hasStages ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
              <span className="text-slate-500 dark:text-slate-400">
                {progress.completed_reads}/{progress.total_possible_reads} READS
              </span>
              <span className="font-bold text-slate-900 dark:text-cyan-300">
                {percentage}%
              </span>
            </div>

            <div className="w-full h-1.5 bg-slate-200/80 dark:bg-white/[0.07] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ease-out ${
                  percentage === 100
                    ? 'bg-mint-400 shadow-[0_0_12px_rgba(52,211,153,0.6)]'
                    : 'bg-gradient-to-r from-cyan-400 to-indigo-500 shadow-[0_0_12px_rgba(34,211,238,0.45)]'
                }`}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        ) : !isLoggedIn ? (
          <div className="text-[11px] font-mono text-slate-400">
            AUTH REQUIRED FOR TELEMETRY
          </div>
        ) : null}

        <div className="pt-2.5 border-t border-slate-200/60 dark:border-cyan-400/10 flex items-center justify-between text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 group-hover:text-brand-600 dark:group-hover:text-cyan-300 transition-colors">
          <span>{hasDueRevisions ? 'Revise Now' : 'Launch Module'}</span>
          <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
        </div>
      </div>
    </Link>
  );
}
