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
      className={`relative bg-[#FFFDF9] rounded-[1.75rem] border-[1.5px] overflow-hidden transition-all duration-200 hover:-translate-y-1 group flex flex-col justify-between ${
        hasDueRevisions
          ? 'border-amber-400 shadow-[0_6px_20px_rgba(245,158,11,0.12)]'
          : 'border-[#E5DDD0] shadow-[0_2px_10px_rgba(24,24,27,0.03)] hover:border-brand-600 hover:shadow-[0_10px_24px_rgba(5,150,105,0.10)]'
      }`}
    >
      {/* Top Accent Strip */}
      <div
        className={`h-1.5 w-full ${
          hasDueRevisions
            ? 'bg-amber-500'
            : percentage === 100 && hasStages
            ? 'bg-brand-600'
            : percentage > 0
            ? 'bg-brand-500'
            : 'bg-[#E5DDD0]'
        }`}
      />

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-3.5">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-2">
            <div className="w-12 h-12 rounded-2xl bg-[#F2ECE1] border border-[#E5DDD0] flex items-center justify-center text-2xl group-hover:scale-110 group-hover:bg-brand-50 group-hover:border-brand-200 transition-all">
              {progress.icon || '📚'}
            </div>

            <div className="flex flex-col items-end gap-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F2ECE1] text-[#3F3F46]">
                {progress.total_lessons} {progress.total_lessons === 1 ? 'Lesson' : 'Lessons'}
              </span>

              {isLoggedIn && hasDueRevisions && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500 text-white">
                  <Clock className="w-3 h-3" />
                  <span>{progress.revisions_due_count} Due</span>
                </span>
              )}
            </div>
          </div>

          {/* Title & Description */}
          <div>
            <h3 className="font-serif text-lg font-bold text-[#18181B] group-hover:text-brand-700 transition-colors line-clamp-1">
              {progress.name}
            </h3>
            <p className="text-xs text-[#71717A] line-clamp-2 mt-1 leading-relaxed">
              {progress.description || 'Interactive speaking lessons and practice material.'}
            </p>
          </div>
        </div>

        {/* Mastery Progress (only if category has stage-enabled lessons) */}
        <div className="space-y-3">
          {isLoggedIn && hasStages ? (
            <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#E5DDD0] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#3F3F46] flex items-center gap-1.5">
                  <BookCheck className="w-3.5 h-3.5 text-brand-600" />
                  <span>{progress.completed_reads}/{progress.total_possible_reads} Reads</span>
                </span>
                <span
                  className={`font-black font-mono ${
                    percentage === 100 ? 'text-brand-700' : 'text-[#18181B]'
                  }`}
                >
                  {percentage}%
                </span>
              </div>

              <div className="w-full h-2 bg-[#E5DDD0] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${
                    percentage === 100
                      ? 'bg-brand-600'
                      : percentage > 0
                      ? 'bg-brand-500'
                      : 'bg-[#E5DDD0]'
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <div className="text-[10px] font-semibold text-[#71717A]">
                {progress.completed_lessons} {progress.completed_lessons === 1 ? 'lesson' : 'lessons'} mastered
              </div>
            </div>
          ) : !isLoggedIn ? (
            <div className="text-[11px] text-[#71717A] pt-1">
              Sign in to track reads &amp; revision progress
            </div>
          ) : null}

          {/* Footer CTA */}
          <div className="pt-2 border-t border-[#E5DDD0] flex items-center justify-between text-xs font-extrabold text-[#18181B] group-hover:text-brand-700">
            <span>{hasDueRevisions ? 'Revise Now' : 'Open Category'}</span>
            <span className="w-7 h-7 rounded-full bg-[#F2ECE1] group-hover:bg-[#18181B] group-hover:text-[#FAF7F2] flex items-center justify-center transition-colors">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
