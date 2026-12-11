import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { Lesson, Category, LessonCardProgress } from '../types/database';
import { formatLessonDisplayDate } from '../lib/dateUtils';
import { BookOpen, Search, ArrowRight, Loader2, Calendar, Sparkles, CheckCircle2, Lock, Clock } from 'lucide-react';

function getOrdinalStage(n: number) {
  if (n === 1) return '1st';
  if (n === 2) return '2nd';
  if (n === 3) return '3rd';
  return `${n}th`;
}

function formatRemainingTime(targetDateStr?: string | null): string {
  if (!targetDateStr) return '';
  const target = new Date(targetDateStr).getTime();
  const now = Date.now();
  const diffMs = target - now;
  if (diffMs <= 0) return 'Ready';

  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

  if (diffHours >= 24) {
    const days = Math.floor(diffHours / 24);
    const remHours = diffHours % 24;
    return `${days}d ${remHours}h`;
  }
  if (diffHours > 0) {
    return `${diffHours}h ${diffMins}m`;
  }
  return `${Math.max(1, diffMins)}m`;
}

export default function LessonsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentCategorySlug = searchParams.get('category') || 'all';

  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [progressMap, setProgressMap] = useState<Record<number, LessonCardProgress>>({});
  const [search, setSearch] = useState('');
  const [onlyDue, setOnlyDue] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const [categoriesData, lessonsData, progressData] = await Promise.all([
          api.getCategories(),
          api.getLessons({ status: 1 }),
          api.getLessonsProgress().catch(() => ({})),
        ]);
        setCategories(categoriesData);
        setLessons(lessonsData);
        setProgressMap(progressData || {});
      } catch (err) {
        console.error('Failed to load lessons or categories:', err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const activeCategory = useMemo(() => {
    if (currentCategorySlug === 'all') return null;
    return categories.find((c) => c.slug === currentCategorySlug) || null;
  }, [categories, currentCategorySlug]);

  const handleSelectCategory = (slug: string) => {
    if (slug === 'all') {
      searchParams.delete('category');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ category: slug });
    }
  };

  const isLessonDue = (lesson: Lesson) => {
    const prog = progressMap[lesson.id];
    const requiresRev = prog?.requires_revision ?? (lesson.requires_revision !== false);
    if (!requiresRev || !prog) return false;
    return !prog.is_fully_completed && prog.current_stage > 0 && Boolean(prog.is_unlocked);
  };

  const categoryFiltered = useMemo(() => {
    let list = lessons;
    if (activeCategory) {
      list = list.filter(
        (l) => l.category_id === activeCategory.id || l.category?.slug === activeCategory.slug
      );
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          (l.category?.name && l.category.name.toLowerCase().includes(q))
      );
    }
    return list;
  }, [lessons, activeCategory, search]);

  const dueCount = useMemo(
    () => categoryFiltered.filter((l) => isLessonDue(l)).length,
    [categoryFiltered, progressMap]
  );

  const filtered = useMemo(() => {
    if (!onlyDue) return categoryFiltered;
    return categoryFiltered.filter((l) => isLessonDue(l));
  }, [categoryFiltered, onlyDue, progressMap]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Search & Revision Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={activeCategory ? `Search in ${activeCategory.name}...` : 'Search lessons...'}
            className="w-full pl-10 pr-9 py-3 text-xs sm:text-sm rounded-2xl bg-[#FFFDF9] border-[1.5px] border-[#E5DDD0] focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/20 transition placeholder:text-[#71717A]"
          />
          <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="w-5 h-5 rounded-full bg-[#E5DDD0] hover:bg-[#D6CEC0] text-[#18181B] flex items-center justify-center text-xs absolute right-3 top-1/2 -translate-y-1/2 transition cursor-pointer"
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        {dueCount > 0 && (
          <button
            type="button"
            onClick={() => setOnlyDue(!onlyDue)}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl text-xs font-extrabold transition cursor-pointer border shrink-0 ${
              onlyDue
                ? 'bg-amber-500 text-white border-amber-700 border-b-[3px]'
                : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>
              {dueCount} {dueCount === 1 ? 'Revision Due' : 'Revisions Due'}
            </span>
          </button>
        )}
      </div>

      {/* Grid of lessons */}
      {isLoading ? (
        <div className="py-20 text-center text-slate-400 flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
          <span className="text-xs font-semibold">Loading lessons...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center text-slate-500 border border-slate-200">
          <p className="font-bold text-sm">No lessons found.</p>
          <p className="text-xs text-slate-400 mt-1">
            {search ? 'Try another search keyword.' : 'No lessons have been published in this category yet.'}
          </p>
          {(search || currentCategorySlug !== 'all' || onlyDue) && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setOnlyDue(false);
                handleSelectCategory('all');
              }}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((lesson) => {
            const catName = lesson.category?.name || 'Lesson';
            const catIcon = lesson.category?.icon || '📚';
            const prog = progressMap[lesson.id];
            const requiresRevision = prog?.requires_revision ?? (lesson.requires_revision !== false);
            const maxStages = prog?.max_stages ?? (requiresRevision ? (lesson.revision_count || 4) : 1);
            const currentStage = prog?.current_stage ?? 0;
            const isCompleted = prog?.is_fully_completed ?? false;
            const isDue = isLessonDue(lesson);
            const pct = requiresRevision && maxStages > 0 ? Math.min(100, Math.round((currentStage / maxStages) * 100)) : 0;

            return (
              <Link
                key={lesson.id}
                to={`/lessons/${lesson.id}`}
                className={`bg-[#FFFDF9] rounded-[1.75rem] border-[1.5px] overflow-hidden transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between group ${
                  isDue
                    ? 'border-amber-400 shadow-[0_6px_20px_rgba(245,158,11,0.12)]'
                    : isCompleted
                    ? 'border-brand-300 hover:border-brand-600 shadow-[0_2px_10px_rgba(24,24,27,0.03)]'
                    : 'border-[#E5DDD0] hover:border-[#18181B]/40 shadow-[0_2px_10px_rgba(24,24,27,0.03)] hover:shadow-[0_10px_24px_rgba(24,24,27,0.07)]'
                }`}
              >
                {/* Top Progress Accent Bar */}
                <div className="h-1.5 w-full bg-[#F2ECE1]">
                  {requiresRevision && (
                    <div
                      className={`h-full transition-all duration-500 ${
                        isCompleted
                          ? 'bg-brand-600'
                          : isDue
                          ? 'bg-amber-500'
                          : currentStage > 0
                          ? 'bg-brand-500'
                          : 'bg-transparent'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      {requiresRevision ? (
                        isCompleted ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-50 text-brand-800 border border-brand-200">
                            <CheckCircle2 className="w-3 h-3 text-brand-600" />
                            <span>All {maxStages} Reads Done</span>
                          </span>
                        ) : isDue ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-300">
                            <Clock className="w-3 h-3 text-amber-700" />
                            <span>{getOrdinalStage(currentStage + 1)} Read Ready</span>
                          </span>
                        ) : currentStage > 0 && !prog?.is_unlocked && prog?.next_unlock_at ? (
                          <span
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F2ECE1] text-[#3F3F46] border border-[#E5DDD0]"
                            title={`${getOrdinalStage(currentStage + 1)} Read unlocks in ${formatRemainingTime(prog.next_unlock_at)}`}
                          >
                            <Lock className="w-3 h-3 text-[#71717A]" />
                            <span>{formatRemainingTime(prog.next_unlock_at)}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-50 text-brand-800 border border-brand-200">
                            <BookOpen className="w-3 h-3 text-brand-600" />
                            <span>1st Read Ready</span>
                          </span>
                        )
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#F2ECE1] text-[#18181B] truncate max-w-[180px]">
                          <span>{catIcon}</span>
                          <span className="truncate">{catName}</span>
                        </span>
                      )}
                      <span className="text-[11px] text-[#71717A] font-mono flex items-center gap-1 shrink-0">
                        <Calendar className="w-3 h-3" />
                        <span>{formatLessonDisplayDate(lesson)}</span>
                      </span>
                    </div>

                    <h3 className="font-serif text-lg font-bold text-[#18181B] group-hover:text-brand-700 transition line-clamp-2 leading-snug">
                      {lesson.title}
                    </h3>

                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {lesson.topic || 'Interactive spoken English lesson to practice speaking naturally and master fluency.'}
                    </p>
                  </div>

                  <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs font-extrabold">
                    <span className="inline-flex items-center gap-1.5 text-brand-600">
                      <span>{isDue ? 'Revise Now' : isCompleted ? 'Review Lesson' : 'Start Learning'}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                    </span>

                    <div className="flex items-center gap-1.5">
                      {isDue && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500 text-white shadow-2xs">
                          <Clock className="w-2.5 h-2.5" />
                          <span>Revision Due</span>
                        </span>
                      )}

                      {requiresRevision && isCompleted ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>{maxStages}/{maxStages}</span>
                        </span>
                      ) : requiresRevision ? (
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono border ${
                            currentStage > 0
                              ? prog?.is_unlocked
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-brand-50 text-brand-700 border-brand-200'
                              : 'bg-slate-50 text-slate-500 border-slate-200'
                          }`}
                        >
                          {currentStage > 0 && !prog?.is_unlocked && (
                            <Lock className="w-2.5 h-2.5 text-brand-500" />
                          )}
                          <span>
                            {currentStage}/{maxStages}
                          </span>
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
