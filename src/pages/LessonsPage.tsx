import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { Lesson, Category, LessonCardProgress } from '../types/database';
import { formatLessonDisplayDate } from '../lib/dateUtils';
import { BookOpen, Search, ArrowUpRight, Loader2, Calendar, CheckCircle2, Lock, Clock } from 'lucide-react';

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

type StatusFilter = 'all' | 'due' | 'mastered';

export default function LessonsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentCategorySlug = searchParams.get('category') || 'all';

  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [progressMap, setProgressMap] = useState<Record<number, LessonCardProgress>>({});
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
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

  const isLessonMastered = (lesson: Lesson) => {
    return Boolean(progressMap[lesson.id]?.is_fully_completed);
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

  const masteredCount = useMemo(
    () => categoryFiltered.filter((l) => isLessonMastered(l)).length,
    [categoryFiltered, progressMap]
  );

  const filtered = useMemo(() => {
    if (statusFilter === 'due') return categoryFiltered.filter((l) => isLessonDue(l));
    if (statusFilter === 'mastered') return categoryFiltered.filter((l) => isLessonMastered(l));
    return categoryFiltered;
  }, [categoryFiltered, statusFilter, progressMap]);

  return (
    <div className="space-y-5 w-full px-4 sm:px-6 lg:px-8 py-6">
      {/* Search + Status Filter Ribbon */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={activeCategory ? `Search in ${activeCategory.name}...` : 'Search lessons...'}
            className="w-full pl-10 pr-9 py-2.5 text-xs sm:text-sm font-medium rounded-xl holo-panel focus:outline-none focus:ring-2 focus:ring-cyan-400/35 transition placeholder:text-slate-400"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="w-6 h-6 rounded-lg bg-slate-200/80 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-700 dark:text-white flex items-center justify-center text-xs font-bold absolute right-2.5 top-1/2 -translate-y-1/2 transition cursor-pointer"
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        {/* 3-State Segmented Filter */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl holo-panel shrink-0">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              statusFilter === 'all'
                ? 'bg-gradient-to-r from-cyan-400 to-brand-500 text-slate-950 font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            All ({categoryFiltered.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('due')}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              statusFilter === 'due'
                ? 'bg-amber-400 text-slate-950 font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Clock className="w-3 h-3" />
            <span>Due ({dueCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('mastered')}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              statusFilter === 'mastered'
                ? 'bg-mint-400 text-slate-950 font-bold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <CheckCircle2 className="w-3 h-3" />
            <span>Mastered ({masteredCount})</span>
          </button>
        </div>
      </div>

      {/* Multi-Column Spatial Mission Grid */}
      {isLoading ? (
        <div className="py-20 text-center text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-brand-500" />
          <span className="text-xs font-mono uppercase tracking-wider">Loading Mission Deck...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="holo-card p-12 text-center text-slate-500">
          <p className="font-display font-bold text-base text-slate-900 dark:text-white">No lessons found.</p>
          <p className="text-xs text-slate-500 mt-1">
            {search ? 'Try another search keyword.' : 'No lessons match the current filter.'}
          </p>
          {(search || currentCategorySlug !== 'all' || statusFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
                handleSelectCategory('all');
              }}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-cyan-400 to-brand-500 text-slate-950 rounded-xl text-xs font-bold cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((lesson, idx) => {
            const catName = lesson.category?.name || 'Lesson';
            const catIcon = lesson.category?.icon || '📚';
            const prog = progressMap[lesson.id];
            const requiresRevision = prog?.requires_revision ?? (lesson.requires_revision !== false);
            const maxStages = prog?.max_stages ?? (requiresRevision ? (lesson.revision_count || 4) : 1);
            const currentStage = prog?.current_stage ?? 0;
            const isCompleted = prog?.is_fully_completed ?? false;
            const isDue = isLessonDue(lesson);

            return (
              <Link
                key={lesson.id}
                to={`/lessons/${lesson.id}`}
                className={`holo-card p-5 flex flex-col justify-between hover:-translate-y-1 hover:border-cyan-400/50 dark:hover:border-cyan-400/50 hover:shadow-[0_0_32px_rgba(6,182,212,0.15)] group ${
                  isDue ? 'ring-1 ring-amber-400/45' : ''
                }`}
              >
                <div className="space-y-3">
                  {/* Top Meta Row */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-bold tracking-widest px-2 py-0.5 rounded-md bg-slate-100/80 dark:bg-white/[0.06] text-slate-500 dark:text-cyan-300/80 border border-slate-200/70 dark:border-white/10">
                      UNIT-{String(idx + 1).padStart(2, '0')}
                    </span>

                    {requiresRevision ? (
                      isCompleted ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-mint-500/15 text-mint-700 dark:text-mint-300 border border-mint-500/25">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Mastered</span>
                        </span>
                      ) : isDue ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                          <Clock className="w-3 h-3 animate-pulse" />
                          <span>{getOrdinalStage(currentStage + 1)} Read</span>
                        </span>
                      ) : currentStage > 0 && !prog?.is_unlocked && prog?.next_unlock_at ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-slate-300 border border-slate-200/70 dark:border-white/10">
                          <Lock className="w-2.5 h-2.5" />
                          <span>{formatRemainingTime(prog.next_unlock_at)}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-500/15 text-brand-700 dark:text-cyan-300 border border-brand-500/25">
                          <BookOpen className="w-3 h-3" />
                          <span>1st Read</span>
                        </span>
                      )
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300">
                        <span>{catIcon}</span>
                        <span>{catName}</span>
                      </span>
                    )}
                  </div>

                  {/* Title & Topic */}
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-cyan-300 transition line-clamp-2 leading-snug">
                      {lesson.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1.5 leading-relaxed">
                      {lesson.topic || 'Interactive spoken English lesson to practice speaking naturally and master fluency.'}
                    </p>
                  </div>
                </div>

                {/* Bottom Stage Dots & Date */}
                <div className="pt-4 mt-4 border-t border-slate-200/60 dark:border-cyan-400/10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    {requiresRevision && (
                      <div className="flex items-center gap-1" title={`Stage ${currentStage} of ${maxStages}`}>
                        {Array.from({ length: maxStages }).map((_, sIdx) => {
                          const done = sIdx < currentStage;
                          const nextDue = isDue && sIdx === currentStage;
                          return (
                            <span
                              key={sIdx}
                              className={`w-2 h-2 rounded-full transition-colors ${
                                done
                                  ? 'bg-mint-400'
                                  : nextDue
                                  ? 'bg-amber-400 animate-pulse'
                                  : 'bg-slate-200 dark:bg-white/10'
                              }`}
                            />
                          );
                        })}
                      </div>
                    )}
                    <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1 tabular-nums">
                      <Calendar className="w-2.5 h-2.5" />
                      <span>{formatLessonDisplayDate(lesson)}</span>
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-mono font-bold uppercase tracking-wider transition ${
                      isDue
                        ? 'text-amber-500 dark:text-amber-300'
                        : 'text-slate-600 dark:text-cyan-300 group-hover:translate-x-0.5'
                    }`}
                  >
                    <span>{isDue ? 'Revise' : isCompleted ? 'Review' : 'Open'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
