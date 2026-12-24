import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { Lesson, Category, LessonCardProgress } from '../types/database';
import { formatLessonDisplayDate } from '../lib/dateUtils';
import { BookOpen, ArrowUpRight, Loader2, Calendar, CheckCircle2, Lock, Clock } from 'lucide-react';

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
  const [searchParams] = useSearchParams();

  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [progressMap, setProgressMap] = useState<Record<number, LessonCardProgress>>({});
  const [isLoading, setIsLoading] = useState(true);

  const defaultCategorySlug = useMemo(() => {
    const daily = categories.find(
      (c) => c.slug === 'daily-classes' || c.name.toLowerCase().includes('daily')
    );
    return daily ? daily.slug : 'all';
  }, [categories]);

  const currentCategorySlug = searchParams.get('category') || defaultCategorySlug;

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

  const isLessonDue = (lesson: Lesson) => {
    const prog = progressMap[lesson.id];
    const requiresRev = prog?.requires_revision ?? (lesson.requires_revision !== false);
    if (!requiresRev || !prog) return false;
    return !prog.is_fully_completed && prog.current_stage > 0 && Boolean(prog.is_unlocked);
  };

  const filtered = useMemo(() => {
    if (!activeCategory) return lessons;
    return lessons.filter(
      (l) => l.category_id === activeCategory.id || l.category?.slug === activeCategory.slug
    );
  }, [lessons, activeCategory]);

  return (
    <div className="space-y-6">
      {/* Multi-Column Grid */}
      {isLoading ? (
        <div className="surface-panel p-14 text-center muted-text flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" style={{ color: 'var(--accent)' }} />
          <span className="text-xs font-medium">Loading lessons...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="surface-panel p-12 text-center space-y-2">
          <p className="font-display font-semibold text-base">No lessons found</p>
          <p className="text-xs muted-text">
            No lessons published in this category yet.
          </p>
          <Link
            to="/"
            className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs accent-btn"
          >
            Back to Home
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-5 items-start">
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
                className="surface-panel overflow-hidden flex flex-col justify-between group transition-all hover:opacity-95"
              >
                <div
                  className="px-5 py-4 border-b space-y-2.5"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border-soft)',
                  }}
                >
                  {/* Top Meta Row */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="minimal-pill font-mono">
                      #{String(idx + 1).padStart(2, '0')} · {catIcon} {catName}
                    </span>

                    {requiresRevision && (
                      isCompleted ? (
                        <span
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-semibold"
                          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Mastered</span>
                        </span>
                      ) : isDue ? (
                        <span
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-semibold"
                          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                        >
                          <Clock className="w-3 h-3" />
                          <span>{getOrdinalStage(currentStage + 1)} Read</span>
                        </span>
                      ) : currentStage > 0 && !prog?.is_unlocked && prog?.next_unlock_at ? (
                        <span className="minimal-pill font-mono">
                          <Lock className="w-2.5 h-2.5" />
                          <span>{formatRemainingTime(prog.next_unlock_at)}</span>
                        </span>
                      ) : (
                        <span className="minimal-pill">
                          <BookOpen className="w-3 h-3" />
                          <span>1st Read</span>
                        </span>
                      )
                    )}
                  </div>

                  {/* Title & Topic */}
                  <div>
                    <h3 className="font-display text-base font-semibold line-clamp-2 leading-snug">
                      {lesson.title}
                    </h3>
                    <p className="text-xs muted-text line-clamp-2 mt-1 leading-relaxed">
                      {lesson.topic || 'Interactive spoken English lesson to practice speaking naturally.'}
                    </p>
                  </div>
                </div>

                {/* Bottom Stage Dots & Date */}
                <div className="px-5 py-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    {requiresRevision && (
                      <div className="flex items-center gap-1" title={`Stage ${currentStage} of ${maxStages}`}>
                        {Array.from({ length: maxStages }).map((_, sIdx) => {
                          const done = sIdx < currentStage;
                          const nextDue = isDue && sIdx === currentStage;
                          return (
                            <span
                              key={sIdx}
                              className="w-2 h-2 rounded-full"
                              style={{
                                backgroundColor: done || nextDue ? 'var(--accent)' : 'var(--border-soft)',
                                opacity: done ? 1 : nextDue ? 0.55 : 0.7,
                              }}
                            />
                          );
                        })}
                      </div>
                    )}
                    <span className="text-[11px] muted-text font-mono flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3 h-3" />
                      <span>{formatLessonDisplayDate(lesson)}</span>
                    </span>
                  </div>

                  <span
                    className="inline-flex items-center gap-1 text-xs font-semibold transition"
                    style={{ color: 'var(--accent)' }}
                  >
                    <span>{isDue ? 'Revise' : isCompleted ? 'Review' : 'Open'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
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
