import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Lesson, CategoryProgress } from '../types/database';
import { formatLessonDisplayDate } from '../lib/dateUtils';
import { ArrowRight, Loader2, ArrowUpRight } from 'lucide-react';
import CategoryPerformanceCard from '../components/home/CategoryPerformanceCard';
import PrivateTutorCard from '../components/home/PrivateTutorCard';

export default function HomePage() {
  const { currentUser, isAdmin, isLoading: isAuthLoading } = useAuth();

  if (!isAuthLoading && currentUser && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const [categoryProgressList, setCategoryProgressList] = useState<CategoryProgress[]>([]);
  const [latestLesson, setLatestLesson] = useState<Lesson | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [progressRes, lessonsList] = await Promise.all([
          currentUser ? api.getCategoryProgress().catch(() => null) : null,
          api.getLessons({ status: 1 }).catch(() => []),
        ]);

        if (progressRes) {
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

        if (lessonsList && lessonsList.length > 0) {
          setLatestLesson(lessonsList[0]);
        }
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [currentUser]);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Column: Spotlight Latest Class + Category Grid */}
        <div className="lg:col-span-8 space-y-6">
          {/* Spotlight Latest Class Card */}
          <div className="relative overflow-hidden rounded-2xl bg-zinc-950 dark:bg-[#111114] text-white p-6 sm:p-7 border border-zinc-800 dark:border-white/[0.08] shadow-xl shadow-zinc-950/10 dark:shadow-black/40">
            {/* Subtle Ambient Azure/Teal Mesh */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_95%_0%,rgba(37,99,235,0.28),transparent),radial-gradient(ellipse_50%_50%_at_10%_100%,rgba(20,184,166,0.16),transparent)] pointer-events-none" />

            {latestLesson ? (
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
                <div className="space-y-3 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brand-500/15 border border-brand-400/30 text-brand-300 text-[11px] font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-mint-400 animate-pulse" />
                      <span>Latest Class</span>
                    </span>
                    {latestLesson.category && (
                      <span className="px-2.5 py-0.5 rounded-full bg-white/[0.07] border border-white/10 text-zinc-200 text-[11px] font-medium">
                        {latestLesson.category.icon || '📚'} {latestLesson.category.name}
                      </span>
                    )}
                    <span className="text-[11px] text-zinc-400 font-mono tabular-nums">
                      {formatLessonDisplayDate(latestLesson)}
                    </span>
                  </div>

                  <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight leading-snug text-white">
                    {latestLesson.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed line-clamp-2">
                    {latestLesson.topic ||
                      'Jump into today’s spoken English practice, master natural sentence patterns, and practice with Akib Sir.'}
                  </p>
                </div>

                <Link
                  to={`/lessons/${latestLesson.id}`}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-100 text-zinc-950 font-semibold text-xs shadow-sm transition shrink-0 group"
                >
                  <span>Start Learning</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
              </div>
            ) : (
              <div className="relative z-10 space-y-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brand-500/15 border border-brand-400/30 text-brand-300 text-[11px] font-semibold">
                  FluentEdge Studio
                </span>
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Welcome to Your Learning Space
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  Explore the structured categories below to build daily fluency, master vocabulary, and practice conversations.
                </p>
              </div>
            )}
          </div>

          {/* Categories Grid */}
          <section>
            {isLoading ? (
              <div className="py-16 text-center text-zinc-500 flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-brand-500" />
                <span className="text-xs font-medium">Loading categories...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {categoryProgressList.map((cat) => (
                  <CategoryPerformanceCard
                    key={cat.id}
                    progress={cat}
                    isLoggedIn={Boolean(currentUser)}
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Rail: AI Study Assistant */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20">
          <PrivateTutorCard />
        </aside>
      </div>
    </div>
  );
}
