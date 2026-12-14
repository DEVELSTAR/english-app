import React from 'react';
import { Link } from 'react-router-dom';
import { CategoryProgress } from '../../types/database';
import { ArrowRight, Clock, BookCheck } from 'lucide-react';

interface CategoryPerformanceCardProps {
  progress: CategoryProgress;
  isLoggedIn: boolean;
}

const DUOTONE_THEMES = [
  { headerBg: 'bg-brand-100', badgeBg: 'bg-brand-600 text-white', barBg: 'bg-brand-600' },
  { headerBg: 'bg-mint-100', badgeBg: 'bg-mint-600 text-white', barBg: 'bg-mint-500' },
  { headerBg: 'bg-sky-100', badgeBg: 'bg-sky-600 text-white', barBg: 'bg-sky-500' },
  { headerBg: 'bg-amber-100', badgeBg: 'bg-amber-500 text-slate-900', barBg: 'bg-amber-500' },
  { headerBg: 'bg-violet-100', badgeBg: 'bg-violet-600 text-white', barBg: 'bg-violet-600' },
  { headerBg: 'bg-rose-100', badgeBg: 'bg-rose-500 text-white', barBg: 'bg-rose-500' },
];

export default function CategoryPerformanceCard({ progress, isLoggedIn }: CategoryPerformanceCardProps) {
  const percentage = progress.percentage || 0;
  const hasDueRevisions = progress.revisions_due_count > 0;
  const hasStages = progress.total_possible_reads > 0;
  const theme = DUOTONE_THEMES[progress.id % DUOTONE_THEMES.length];

  return (
    <Link
      to={`/lessons?category=${progress.slug}`}
      className={`group flex flex-col justify-between bg-white rounded-3xl border-2 border-slate-900 overflow-hidden transition-all duration-150 hover:-translate-y-1 ${
        hasDueRevisions
          ? 'shadow-[0_5px_0_0_#F59E0B]'
          : 'shadow-[0_4px_0_0_#0F172A] hover:shadow-[0_6px_0_0_#0F172A]'
      }`}
    >
      {/* Duotone Header Band */}
      <div className={`${theme.headerBg} px-5 py-4 border-b-2 border-slate-900 flex items-center justify-between gap-2`}>
        <div className="w-12 h-12 rounded-2xl bg-white border-2 border-slate-900 shadow-[0_2px_0_0_#0F172A] flex items-center justify-center text-2xl group-hover:scale-105 transition-transform">
          {progress.icon || '📚'}
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-black bg-white border-2 border-slate-900 text-slate-900">
            {progress.total_lessons} {progress.total_lessons === 1 ? 'Lesson' : 'Lessons'}
          </span>

          {isLoggedIn && hasDueRevisions && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-black bg-accent-400 border-2 border-slate-900 text-slate-900">
              <Clock className="w-3 h-3" />
              <span>{progress.revisions_due_count} Due</span>
            </span>
          )}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        {/* Title & Description */}
        <div>
          <h3 className="font-display text-lg font-black text-slate-900 group-hover:text-brand-600 transition-colors line-clamp-1">
            {progress.name}
          </h3>
          <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed font-medium">
            {progress.description || 'Interactive speaking lessons and practice material.'}
          </p>
        </div>

        {/* Mastery Progress */}
        <div className="space-y-3">
          {isLoggedIn && hasStages ? (
            <div className="p-3 rounded-2xl bg-slate-50 border-2 border-slate-200 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-slate-700 flex items-center gap-1.5">
                  <BookCheck className="w-3.5 h-3.5 text-brand-600" />
                  <span>{progress.completed_reads}/{progress.total_possible_reads} Reads</span>
                </span>
                <span className="font-black font-mono text-slate-900">
                  {percentage}%
                </span>
              </div>

              <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${
                    percentage === 100 ? 'bg-mint-500' : theme.barBg
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <div className="text-[10px] font-bold text-slate-500">
                {progress.completed_lessons} {progress.completed_lessons === 1 ? 'lesson' : 'lessons'} mastered
              </div>
            </div>
          ) : !isLoggedIn ? (
            <div className="text-[11px] font-semibold text-slate-500 pt-1">
              Sign in to track reads &amp; revision progress
            </div>
          ) : null}

          {/* Footer CTA */}
          <div className="pt-2 border-t-2 border-slate-100 flex items-center justify-between text-xs font-black text-slate-900 group-hover:text-brand-600">
            <span>{hasDueRevisions ? 'Revise Now' : 'Open Category'}</span>
            <span className="w-8 h-8 rounded-xl bg-slate-100 border-2 border-slate-900 group-hover:bg-brand-600 group-hover:text-white flex items-center justify-center transition-colors">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
