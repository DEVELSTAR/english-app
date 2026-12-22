import React from 'react';
import { Link } from 'react-router-dom';
import { CategoryProgress } from '../../types/database';
import { ArrowUpRight, Clock } from 'lucide-react';

interface CategoryPerformanceCardProps {
  progress: CategoryProgress;
  isLoggedIn: boolean;
}

export default function CategoryPerformanceCard({ progress, isLoggedIn }: CategoryPerformanceCardProps) {
  const percentage = progress.percentage || 0;
  const hasDueRevisions = progress.revisions_due_count > 0;
  const hasStages = progress.total_possible_reads > 0;

  return (
    <Link
      to={`/lessons?category=${progress.slug}`}
      className={`group flex flex-col justify-between glass-card p-4 hover:-translate-y-0.5 hover:border-brand-500/40 dark:hover:border-brand-400/40 ${
        hasDueRevisions ? 'ring-1 ring-amber-500/35' : ''
      }`}
    >
      <div className="space-y-3">
        {/* Top Row: Icon + Metadata Pills */}
        <div className="flex items-center justify-between gap-2">
          <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/[0.08] flex items-center justify-center text-lg group-hover:scale-105 transition-transform">
            {progress.icon || '📚'}
          </div>

          <div className="flex items-center gap-1.5">
            {isLoggedIn && hasDueRevisions && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25">
                <Clock className="w-2.5 h-2.5" />
                <span>{progress.revisions_due_count} Due</span>
              </span>
            )}
            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-zinc-100 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 border border-zinc-200/70 dark:border-white/[0.06] font-mono tabular-nums">
              {progress.total_lessons} {progress.total_lessons === 1 ? 'lesson' : 'lessons'}
            </span>
          </div>
        </div>

        {/* Title & Description */}
        <div>
          <h3 className="font-display text-sm sm:text-base font-bold text-zinc-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-1">
            {progress.name}
          </h3>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1 leading-relaxed">
            {progress.description || 'Interactive speaking lessons and practice material.'}
          </p>
        </div>
      </div>

      {/* Bottom: Progress & CTA */}
      <div className="pt-4 mt-3 space-y-3">
        {isLoggedIn && hasStages ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-zinc-500 dark:text-zinc-400 font-medium font-mono tabular-nums">
                {progress.completed_reads}/{progress.total_possible_reads} reads
              </span>
              <span className="font-semibold font-mono tabular-nums text-zinc-900 dark:text-white">
                {percentage}%
              </span>
            </div>

            <div className="w-full h-1.5 bg-zinc-100 dark:bg-white/[0.07] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ease-out ${
                  percentage === 100
                    ? 'bg-mint-500'
                    : 'bg-gradient-to-r from-brand-600 to-mint-400'
                }`}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        ) : !isLoggedIn ? (
          <div className="text-[11px] text-zinc-400">
            Sign in to track reads &amp; progress
          </div>
        ) : null}

        <div className="pt-2.5 border-t border-zinc-100 dark:border-white/[0.06] flex items-center justify-between text-[11px] font-semibold text-zinc-600 dark:text-zinc-300 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
          <span>{hasDueRevisions ? 'Revise Now' : 'Open Category'}</span>
          <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
        </div>
      </div>
    </Link>
  );
}
