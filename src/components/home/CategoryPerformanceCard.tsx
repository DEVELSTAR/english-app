import React from 'react';
import { Link } from 'react-router-dom';
import { CategoryProgress } from '../../types/database';
import { ArrowRight, Clock, BookCheck } from 'lucide-react';

interface CategoryPerformanceCardProps {
  progress: CategoryProgress;
  isLoggedIn: boolean;
}

const GLASS_ACCENTS = [
  { glow: 'from-brand-500/15 to-mint-500/10', strip: 'from-brand-500 to-mint-400', iconBg: 'bg-brand-500/15 text-brand-600 dark:text-brand-300' },
  { glow: 'from-mint-500/15 to-cyan-500/10', strip: 'from-mint-500 to-teal-400', iconBg: 'bg-mint-500/15 text-mint-600 dark:text-mint-300' },
  { glow: 'from-violet-500/15 to-fuchsia-500/10', strip: 'from-violet-500 to-fuchsia-400', iconBg: 'bg-violet-500/15 text-violet-600 dark:text-violet-300' },
  { glow: 'from-amber-500/15 to-rose-500/10', strip: 'from-amber-500 to-rose-400', iconBg: 'bg-amber-500/15 text-amber-600 dark:text-amber-300' },
  { glow: 'from-sky-500/15 to-indigo-500/10', strip: 'from-sky-500 to-brand-400', iconBg: 'bg-sky-500/15 text-sky-600 dark:text-sky-300' },
  { glow: 'from-emerald-500/15 to-brand-500/10', strip: 'from-emerald-500 to-brand-500', iconBg: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300' },
];

export default function CategoryPerformanceCard({ progress, isLoggedIn }: CategoryPerformanceCardProps) {
  const percentage = progress.percentage || 0;
  const hasDueRevisions = progress.revisions_due_count > 0;
  const hasStages = progress.total_possible_reads > 0;
  const accent = GLASS_ACCENTS[progress.id % GLASS_ACCENTS.length];

  return (
    <Link
      to={`/lessons?category=${progress.slug}`}
      className={`group relative flex flex-col justify-between glass-card overflow-hidden hover:-translate-y-0.5 hover:border-brand-400/50 dark:hover:border-brand-400/40 ${
        hasDueRevisions ? 'ring-1 ring-amber-400/50' : ''
      }`}
    >
      {/* Subtle Top Gradient Strip */}
      <div
        className={`h-1 w-full bg-gradient-to-r ${
          hasDueRevisions ? 'from-amber-400 to-rose-400' : accent.strip
        }`}
      />

      {/* Frosted Header Area */}
      <div className={`px-4 pt-4 pb-2 flex items-center justify-between gap-2 bg-gradient-to-br ${accent.glow}`}>
        <div className={`w-9 h-9 rounded-xl border border-white/40 dark:border-white/10 backdrop-blur-md flex items-center justify-center text-lg shadow-sm group-hover:scale-105 transition-transform ${accent.iconBg}`}>
          {progress.icon || '📚'}
        </div>

        <div className="flex items-center gap-1.5">
          {isLoggedIn && hasDueRevisions && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
              <Clock className="w-3 h-3" />
              <span>{progress.revisions_due_count} Due</span>
            </span>
          )}
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/70 dark:bg-white/10 text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-white/10">
            {progress.total_lessons} {progress.total_lessons === 1 ? 'Lesson' : 'Lessons'}
          </span>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        {/* Title & Description */}
        <div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-1">
            {progress.name}
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
            {progress.description || 'Interactive speaking lessons and practice material.'}
          </p>
        </div>

        {/* Mastery Progress */}
        <div className="space-y-2.5">
          {isLoggedIn && hasStages ? (
            <div className="p-2.5 rounded-xl bg-slate-50/70 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  <BookCheck className="w-3.5 h-3.5 text-brand-500" />
                  <span>{progress.completed_reads}/{progress.total_possible_reads} Reads</span>
                </span>
                <span className="font-bold font-mono text-slate-900 dark:text-white">
                  {percentage}%
                </span>
              </div>

              <div className="w-full h-1.5 bg-slate-200/80 dark:bg-white/10 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r transition-all duration-700 ease-out ${
                    percentage === 100 ? 'from-mint-500 to-mint-400' : 'from-brand-600 to-mint-400'
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                {progress.completed_lessons} {progress.completed_lessons === 1 ? 'lesson' : 'lessons'} mastered
              </div>
            </div>
          ) : !isLoggedIn ? (
            <div className="text-[11px] text-slate-400 pt-1">
              Sign in to track reads &amp; revision progress
            </div>
          ) : null}

          {/* Footer CTA */}
          <div className="pt-2 border-t border-slate-200/60 dark:border-white/10 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 group-hover:text-brand-600 dark:group-hover:text-brand-400">
            <span>{hasDueRevisions ? 'Revise Now' : 'Open Category'}</span>
            <span className="w-7 h-7 rounded-lg bg-slate-100/80 dark:bg-white/5 group-hover:bg-brand-600 group-hover:text-white flex items-center justify-center transition-colors">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
