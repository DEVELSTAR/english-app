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
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Search & Revision Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={activeCategory ? `Search in ${activeCategory.name}...` : 'Search lessons...'}
            className="w-full pl-10 pr-9 py-3 text-xs sm:text-sm font-semibold rounded-2xl bg-white border-2 border-slate-900 shadow-[0_3px_0_0_#0F172A] focus:outline-none focus:ring-2 focus:ring-brand-500/30 transition placeholder:text-slate-400"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="w-6 h-6 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-900 flex items-center justify-center text-xs font-black absolute right-3 top-1/2 -translate-y-1/2 transition cursor-pointer"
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
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl text-xs font-black transition cursor-pointer tactile-btn shrink-0 ${
              onlyDue
                ? 'bg-accent-400 text-slate-900'
                : 'bg-accent-100 text-slate-900 hover:bg-accent-200'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>
              {dueCount} {dueCount === 1 ? 'Revision Due' : 'Revisions Due'}
            </span>
          </button>
        )}
      </div>

      {/* Grid/List of lessons */}
      {isLoading ? (
        <div className="py-20 text-center text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
          <span className="text-xs font-bold">Loading lessons...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center text-slate-600 border-2 border-slate-900 shadow-[0_4px_0_0_#0F172A]">
          <p className="font-display font-black text-base text-slate-900">No lessons found.</p>
          <p className="text-xs text-slate-500 mt-1 font-medium">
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
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-brand-600 text-white rounded-xl text-xs tactile-btn cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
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
                className={`block bg-white rounded-3xl border-2 border-slate-900 p-5 sm:p-6 transition-all duration-150 hover:-translate-y-0.5 group ${
                  isDue
                    ? 'shadow-[0_4px_0_0_#F59E0B] hover:shadow-[0_6px_0_0_#F59E0B]'
                    : 'shadow-[0_4px_0_0_#0F172A] hover:shadow-[0_6px_0_0_#0F172A]'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  {/* Left: Index + Title & Metadata */}
                  <div className="flex items-start gap-4 min-w-0 flex-1">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center font-mono text-xs font-black shrink-0 border-2 border-slate-900 shadow-[0_2px_0_0_#0F172A] ${
                        isDue
                          ? 'bg-accent-400 text-slate-900'
                          : isCompleted
                          ? 'bg-mint-400 text-slate-900'
                          : 'bg-brand-100 text-brand-900'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {requiresRevision ? (
                          isCompleted ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-black bg-mint-100 text-slate-900 border-2 border-slate-900">
                              <CheckCircle2 className="w-3 h-3 text-mint-600" />
                              <span>All {maxStages} Reads Done</span>
                            </span>
                          ) : isDue ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-black bg-accent-400 text-slate-900 border-2 border-slate-900">
                              <Clock className="w-3 h-3" />
                              <span>{getOrdinalStage(currentStage + 1)} Read Ready</span>
                            </span>
                          ) : currentStage > 0 && !prog?.is_unlocked && prog?.next_unlock_at ? (
                            <span
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold bg-slate-100 text-slate-700 border-2 border-slate-900"
                              title={`${getOrdinalStage(currentStage + 1)} Read unlocks in ${formatRemainingTime(prog.next_unlock_at)}`}
                            >
                              <Lock className="w-3 h-3 text-slate-500" />
                              <span>{formatRemainingTime(prog.next_unlock_at)}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-black bg-brand-100 text-slate-900 border-2 border-slate-900">
                              <BookOpen className="w-3 h-3 text-brand-600" />
                              <span>1st Read Ready</span>
                            </span>
                          )
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-900 border-2 border-slate-900">
                            <span>{catIcon}</span>
                            <span>{catName}</span>
                          </span>
                        )}

                        <span className="text-[11px] text-slate-500 font-mono font-bold flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>{formatLessonDisplayDate(lesson)}</span>
                        </span>
                      </div>

                      <h3 className="font-display text-lg sm:text-xl font-black text-slate-900 group-hover:text-brand-600 transition line-clamp-1">
                        {lesson.title}
                      </h3>

                      <p className="text-xs text-slate-600 line-clamp-1 leading-relaxed font-medium">
                        {lesson.topic || 'Interactive spoken English lesson to practice speaking naturally and master fluency.'}
                      </p>
                    </div>
                  </div>

                  {/* Right: Progress Meter & CTA */}
                  <div className="flex items-center justify-between md:justify-end gap-4 shrink-0 pt-3 md:pt-0 border-t-2 md:border-t-0 border-slate-100">
                    {requiresRevision && (
                      <div className="w-32 space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-extrabold font-mono">
                          <span className="text-slate-500">Stage</span>
                          <span className="text-slate-900">
                            {currentStage}/{maxStages}
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-300">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isCompleted ? 'bg-mint-500' : isDue ? 'bg-accent-500' : 'bg-brand-600'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <span
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black border-2 border-slate-900 shadow-[0_2px_0_0_#0F172A] transition ${
                        isDue
                          ? 'bg-accent-400 text-slate-900'
                          : 'bg-slate-100 group-hover:bg-brand-600 text-slate-900 group-hover:text-white'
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
