import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { Lesson, Category, LessonCardProgress } from '../types/database';
import { formatLessonDisplayDate } from '../lib/dateUtils';
import { BookOpen, Search, ArrowRight, Loader2, Calendar, CheckCircle2, Lock, Clock } from 'lucide-react';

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
    <div className="space-y-5 w-full px-4 sm:px-6 lg:px-8 py-6">
      {/* Search & Revision Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={activeCategory ? `Search in ${activeCategory.name}...` : 'Search lessons...'}
            className="w-full pl-10 pr-9 py-2.5 text-xs sm:text-sm font-medium rounded-xl glass-panel focus:outline-none focus:ring-2 focus:ring-brand-500/35 transition placeholder:text-slate-400"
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

        {dueCount > 0 && (
          <button
            type="button"
            onClick={() => setOnlyDue(!onlyDue)}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 border ${
              onlyDue
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
                : 'glass-panel text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 border-amber-500/30'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>
              {dueCount} {dueCount === 1 ? 'Revision Due' : 'Revisions Due'}
            </span>
          </button>
        )}
      </div>

      {/* Lessons List */}
      {isLoading ? (
        <div className="py-20 text-center text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-brand-500" />
          <span className="text-xs font-semibold">Loading lessons...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-12 text-center text-slate-500">
          <p className="font-display font-bold text-base text-slate-900 dark:text-white">No lessons found.</p>
          <p className="text-xs text-slate-500 mt-1">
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
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-semibold shadow-md shadow-brand-600/20 cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((lesson, idx) => {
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
                className={`block glass-card p-4 sm:p-5 hover:-translate-y-0.5 hover:border-brand-400/50 dark:hover:border-brand-400/40 group ${
                  isDue ? 'ring-1 ring-amber-400/50' : ''
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
                  {/* Left: Index + Title & Metadata */}
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono text-xs font-bold shrink-0 border ${
                        isDue
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                          : isCompleted
                          ? 'bg-mint-500/15 text-mint-700 dark:text-mint-300 border-mint-500/30'
                          : 'bg-brand-500/15 text-brand-700 dark:text-brand-300 border-brand-500/25'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {requiresRevision ? (
                          isCompleted ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-mint-500/15 text-mint-700 dark:text-mint-300 border border-mint-500/25">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>All {maxStages} Reads Done</span>
                            </span>
                          ) : isDue ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                              <Clock className="w-3 h-3" />
                              <span>{getOrdinalStage(currentStage + 1)} Read Ready</span>
                            </span>
                          ) : currentStage > 0 && !prog?.is_unlocked && prog?.next_unlock_at ? (
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-white/10"
                              title={`${getOrdinalStage(currentStage + 1)} Read unlocks in ${formatRemainingTime(prog.next_unlock_at)}`}
                            >
                              <Lock className="w-3 h-3" />
                              <span>{formatRemainingTime(prog.next_unlock_at)}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-500/15 text-brand-700 dark:text-brand-300 border border-brand-500/25">
                              <BookOpen className="w-3 h-3" />
                              <span>1st Read Ready</span>
                            </span>
                          )
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                            <span>{catIcon}</span>
                            <span>{catName}</span>
                          </span>
                        )}

                        <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>{formatLessonDisplayDate(lesson)}</span>
                        </span>
                      </div>

                      <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition line-clamp-1">
                        {lesson.title}
                      </h3>

                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                        {lesson.topic || 'Interactive spoken English lesson to practice speaking naturally and master fluency.'}
                      </p>
                    </div>
                  </div>

                  {/* Right: Visual Stage Dots & CTA */}
                  <div className="flex items-center justify-between md:justify-end gap-4 shrink-0 pt-2.5 md:pt-0 border-t md:border-t-0 border-zinc-200/70 dark:border-white/[0.06]">
                    {requiresRevision && (
                      <div className="flex items-center gap-2.5">
                        <div className="flex items-center gap-1" title={`Stage ${currentStage} of ${maxStages}`}>
                          {Array.from({ length: maxStages }).map((_, sIdx) => {
                            const done = sIdx < currentStage;
                            const nextDue = isDue && sIdx === currentStage;
                            return (
                              <span
                                key={sIdx}
                                className={`w-2.5 h-2.5 rounded-full transition-colors ${
                                  done
                                    ? 'bg-mint-500'
                                    : nextDue
                                    ? 'bg-amber-400 animate-pulse'
                                    : 'bg-zinc-200 dark:bg-white/10'
                                }`}
                              />
                            );
                          })}
                        </div>
                        <span className="text-[11px] font-mono tabular-nums font-semibold text-zinc-500 dark:text-zinc-400">
                          {currentStage}/{maxStages}
                        </span>
                      </div>
                    )}

                    <span
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                        isDue
                          ? 'bg-amber-400 text-zinc-950'
                          : 'bg-zinc-100 dark:bg-white/[0.06] group-hover:bg-zinc-900 dark:group-hover:bg-white text-zinc-800 dark:text-zinc-200 group-hover:text-white dark:group-hover:text-zinc-950'
                      }`}
                    >
                      <span>{isDue ? 'Revise' : isCompleted ? 'Review' : 'Open'}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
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
