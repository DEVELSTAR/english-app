import React, { useState, useEffect, useMemo } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Lesson,
  CategoryProgress,
  LessonCardProgress,
  ProgressSummary,
} from '../types/database';
import {
  Award,
  Clock,
  Sparkles,
  ArrowRight,
  FolderKanban,
} from 'lucide-react';

export default function HomePage() {
  const { currentUser, isAdmin, isLoading: isAuthLoading } = useAuth();

  if (!isAuthLoading && currentUser && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const [categoryProgressList, setCategoryProgressList] = useState<CategoryProgress[]>([]);
  const [progressSummary, setProgressSummary] = useState<ProgressSummary | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progressMap, setProgressMap] = useState<Record<number, LessonCardProgress>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [progressRes, lessonsList, lessonProgMap] = await Promise.all([
          currentUser ? api.getCategoryProgress().catch(() => null) : null,
          api.getLessons({ status: 1 }).catch(() => []),
          currentUser ? api.getLessonsProgress().catch(() => ({})) : Promise.resolve({}),
        ]);

        if (progressRes) {
          setProgressSummary(progressRes);
          setCategoryProgressList(progressRes.categories);
        } else {
          const categoriesList = await api.getCategories().catch(() => []);
          const guestCategoryProgress: CategoryProgress[] = categoriesList.map((c) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            icon: c.icon || '📚',
            description: c.description || '',
            total_lessons: c.lessons_count || 0,
            completed_lessons: 0,
            in_progress_lessons: 0,
            total_possible_reads: (c.lessons_count || 0) * 4,
            completed_reads: 0,
            percentage: 0,
            revisions_due_count: 0,
          }));
          setCategoryProgressList(guestCategoryProgress);
        }

        setLessons(lessonsList || []);
        setProgressMap(lessonProgMap || {});
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [currentUser]);

  const lessonsByCategory = useMemo(() => {
    const grouped: Record<number, Lesson[]> = {};
    for (const lesson of lessons) {
      const catId = lesson.category_id ?? lesson.category?.id;
      if (catId != null) {
        if (!grouped[catId]) grouped[catId] = [];
        grouped[catId].push(lesson);
      }
    }
    return grouped;
  }, [lessons]);

  const nextDueLesson = useMemo(() => {
    return lessons.find((l) => {
      const p = progressMap[l.id];
      const req = p?.requires_revision ?? (l.requires_revision !== false);
      return req && p && !p.is_fully_completed && p.current_stage > 0 && p.is_unlocked;
    });
  }, [lessons, progressMap]);

  const overallPct = progressSummary?.overall_percentage ?? 0;
  const totalReads = categoryProgressList.reduce((acc, c) => acc + (c.completed_reads || 0), 0);
  const totalPossibleReads = categoryProgressList.reduce((acc, c) => acc + (c.total_possible_reads || 0), 0);
  const dueCount = progressSummary?.total_revisions_due ?? 0;
  const allMastered = totalPossibleReads > 0 && overallPct === 100;

  return (
    <div className="space-y-6">
      {/* Full-Width Top Summary Strip (Sankalp pattern) */}
      <div className="surface-panel px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            <FolderKanban className="w-4 h-4" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg leading-tight">
              Lesson Categories
            </h1>
            <p className="text-xs muted-text">
              {categoryProgressList.length} {categoryProgressList.length === 1 ? 'category' : 'categories'} · {lessons.length} published lessons
            </p>
          </div>
        </div>

        {/* Right Mastery Progress Bar */}
        <div className="flex items-center gap-3.5 flex-1 lg:max-w-md lg:justify-end">
          {allMastered ? (
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold shrink-0"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
              }}
            >
              <Award className="w-3.5 h-3.5" />
              All mastered!
            </span>
          ) : dueCount > 0 && nextDueLesson ? (
            <Link
              to={`/lessons/${nextDueLesson.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold shrink-0 transition hover:opacity-85"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
              }}
              title={`Revise: ${nextDueLesson.title}`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{dueCount} due</span>
            </Link>
          ) : null}

          <div
            className="flex-1 h-2.5 rounded-full overflow-hidden max-w-xs"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${overallPct}%`, backgroundColor: 'var(--accent)' }}
            />
          </div>
          <span className="text-xs font-mono muted-text shrink-0 tabular-nums">
            {totalReads}/{totalPossibleReads} reads
          </span>
          <span
            className="px-3 py-1 rounded-xl font-mono text-sm font-bold shrink-0 tabular-nums"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent)',
            }}
          >
            {overallPct}%
          </span>
        </div>
      </div>

      {/* Full-Width Multi-Column Category Card Grid */}
      {isLoading ? (
        <div className="surface-panel p-14 text-center text-sm muted-text">
          Loading categories...
        </div>
      ) : categoryProgressList.length === 0 ? (
        <div className="surface-panel p-14 text-center space-y-3">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center mx-auto"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent)',
            }}
          >
            <Sparkles className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium">No lesson categories available yet</p>
          <Link to="/lessons" className="accent-btn inline-flex px-4 py-2 text-xs">
            View all lessons
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-5 items-start">
          {categoryProgressList.map((cat) => {
            const catLessons = lessonsByCategory[cat.id] || [];
            const recentLessons = catLessons.slice(0, 3);
            const isCategoryComplete = cat.total_lessons > 0 && cat.percentage === 100;

            return (
              <Link
                key={cat.id}
                to={`/lessons?category=${cat.slug}`}
                className="surface-panel overflow-hidden block group transition-all hover:opacity-95"
              >
                {/* Category Card Header */}
                <div
                  className="px-5 py-4 border-b"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border-soft)',
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0 mt-0.5 transition-colors"
                        style={
                          isCategoryComplete
                            ? { backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }
                            : { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }
                        }
                      >
                        <span>{cat.icon || '📚'}</span>
                      </div>

                      <div className="min-w-0 space-y-1.5">
                        <h2 className="font-display font-semibold text-base leading-snug">
                          {cat.name}
                        </h2>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="minimal-pill">
                            {cat.total_lessons} {cat.total_lessons === 1 ? 'lesson' : 'lessons'}
                          </span>
                          {currentUser && cat.total_lessons > 0 && (
                            <span className="minimal-pill">
                              {cat.completed_lessons}/{cat.total_lessons} mastered
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <span
                      className="px-2.5 py-1 rounded-xl font-mono text-xs font-semibold shrink-0 tabular-nums"
                      style={
                        isCategoryComplete
                          ? { backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }
                          : {
                              backgroundColor: 'var(--bg-surface)',
                              color: 'var(--accent)',
                              border: '1px solid var(--border-soft)',
                            }
                      }
                    >
                      {cat.percentage}%
                    </span>
                  </div>

                  <div
                    className="mt-3 h-1.5 rounded-full overflow-hidden"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${cat.percentage}%`, backgroundColor: 'var(--accent)' }}
                    />
                  </div>
                </div>

                {/* Recent Lessons Preview Inside Category */}
                <div className="divide-y" style={{ borderColor: 'var(--border-soft)' }}>
                  <div className="px-5 py-3.5 space-y-2">
                    {cat.description && (
                      <p className="text-xs muted-text line-clamp-2 leading-relaxed">
                        {cat.description}
                      </p>
                    )}

                    {recentLessons.length > 0 ? (
                      <div className="space-y-1.5 pt-0.5">
                        {recentLessons.map((lesson) => (
                          <div key={lesson.id} className="flex items-center gap-2 text-xs">
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: 'var(--accent)' }}
                            />
                            <span className="truncate font-medium" style={{ color: 'var(--text-main)' }}>
                              {lesson.title}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      !cat.description && (
                        <p className="text-xs muted-text">No lessons published yet.</p>
                      )
                    )}
                  </div>

                  {/* Card Footer */}
                  <div
                    className="px-5 py-3 flex items-center justify-between gap-3"
                    style={{ borderColor: 'var(--border-soft)' }}
                  >
                    <span className="text-xs font-medium muted-text font-mono tabular-nums">
                      {cat.revisions_due_count > 0 ? (
                        <span style={{ color: 'var(--accent)' }} className="font-semibold">
                          {cat.revisions_due_count} revision{cat.revisions_due_count > 1 ? 's' : ''} due
                        </span>
                      ) : isCategoryComplete ? (
                        'All completed'
                      ) : (
                        `${cat.completed_reads}/${cat.total_possible_reads} reads`
                      )}
                    </span>

                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs accent-btn">
                      <span>View Lessons</span>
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
