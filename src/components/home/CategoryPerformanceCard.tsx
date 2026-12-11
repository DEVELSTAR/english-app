import React from 'react';
import { Link } from 'react-router-dom';
import { CategoryProgress } from '../../types/database';
import { ArrowRight, Clock, BookCheck } from 'lucide-react';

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
      className={`relative bg-white rounded-3xl border overflow-hidden transition-all duration-200 hover:-translate-y-1 group flex flex-col justify-between ${
        hasDueRevisions
          ? 'border-amber-300 ring-2 ring-amber-100/80 shadow-md hover:shadow-xl'
          : 'border-slate-200/80 shadow-[0_2px_8px_rgba(15,23,42,0.04)] hover:border-brand-300 hover:shadow-lg'
      }`}
    >
      {/* Top Accent Strip */}
      <div
        className={`h-1.5 w-full ${
          hasDueRevisions
            ? 'bg-gradient-to-r from-amber-400 to-orange-500'
            : percentage === 100 && hasStages
            ? 'bg-gradient-to-r from-emerald-400 to-teal-500'
            : percentage > 0
            ? 'bg-gradient-to-r from-brand-500 to-indigo-500'
            : 'bg-slate-100'
        }`}
      />

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-3.5">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-2">
            <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-center text-2xl group-hover:scale-110 group-hover:bg-brand-50 group-hover:border-brand-100 transition-all">
              {progress.icon || '📚'}
            </div>

            <div className="flex flex-col items-end gap-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                {progress.total_lessons} {progress.total_lessons === 1 ? 'Lesson' : 'Lessons'}
              </span>

              {isLoggedIn && hasDueRevisions && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500 text-white shadow-xs">
                  <Clock className="w-3 h-3" />
                  <span>{progress.revisions_due_count} Due</span>
                </span>
              )}
            </div>
          </div>

          {/* Title & Description */}
          <div>
            <h3 className="text-base font-extrabold text-slate-900 group-hover:text-brand-600 transition-colors line-clamp-1">
              {progress.name}
            </h3>
            <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
              {progress.description || 'Interactive speaking lessons and practice material.'}
            </p>
          </div>
        </div>

        {/* Mastery Progress (only if category has stage-enabled lessons) */}
        <div className="space-y-3">
          {isLoggedIn && hasStages ? (
            <div className="p-3 rounded-2xl bg-slate-50/80 border border-slate-100 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-600 flex items-center gap-1.5">
                  <BookCheck className="w-3.5 h-3.5 text-brand-600" />
                  <span>{progress.completed_reads}/{progress.total_possible_reads} Reads</span>
                </span>
                <span
                  className={`font-black font-mono ${
                    percentage === 100 ? 'text-emerald-600' : 'text-brand-600'
                  }`}
                >
                  {percentage}%
                </span>
              </div>

              <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${
                    percentage === 100
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                      : percentage > 0
                      ? 'bg-gradient-to-r from-brand-500 to-indigo-600'
                      : 'bg-slate-200'
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <div className="text-[10px] font-semibold text-slate-400">
                {progress.completed_lessons} {progress.completed_lessons === 1 ? 'lesson' : 'lessons'} mastered
              </div>
            </div>
          ) : !isLoggedIn ? (
            <div className="text-[11px] text-slate-400 pt-1">
              Sign in to track reads & revision progress
            </div>
          ) : null}

          {/* Footer CTA */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold text-brand-600 group-hover:text-brand-700">
            <span>{hasDueRevisions ? 'Revise Now' : 'Open Category'}</span>
            <span className="w-6 h-6 rounded-full bg-brand-50 group-hover:bg-brand-600 group-hover:text-white flex items-center justify-center transition-colors">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
