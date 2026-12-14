import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Lesson, CategoryProgress } from '../types/database';
import { formatLessonDisplayDate } from '../lib/dateUtils';
import { Sparkles, ArrowRight, Loader2 } from 'lucide-react';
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      {/* Asymmetric Bento Grid Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-start">
        {/* Left Main Column: Featured Hero + Category Bento Cards */}
        <div className="lg:col-span-8 space-y-8">
          {/* Featured Latest Class Duotone Hero Card */}
          <div className="relative overflow-hidden rounded-[2rem] bg-brand-600 text-white p-6 sm:p-9 border-2 border-slate-900 shadow-[0_6px_0_0_#0F172A]">
            {latestLesson ? (
              <div className="relative z-10 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-accent-400 text-slate-900 border-2 border-slate-900 text-[11px] font-black uppercase tracking-wider shadow-[0_2px_0_0_#0F172A]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Latest Class</span>
                  </span>
                  {latestLesson.category && (
                    <span className="px-3 py-1 rounded-xl bg-white/15 border-2 border-white/30 text-white text-[11px] font-extrabold">
                      {latestLesson.category.icon || '📚'} {latestLesson.category.name}
                    </span>
                  )}
                  <span className="text-[11px] text-brand-100 font-mono font-bold">
                    • {formatLessonDisplayDate(latestLesson)}
                  </span>
                </div>

                <h2 className="font-display text-2xl sm:text-4xl font-black tracking-tight leading-[1.12] text-white">
                  {latestLesson.title}
                </h2>

                <p className="text-xs sm:text-sm text-brand-100 leading-relaxed max-w-xl line-clamp-2 font-medium">
                  {latestLesson.topic ||
                    'Jump into today’s spoken English practice, master natural sentence patterns, and practice with Akib Sir.'}
                </p>

                <div className="pt-2">
                  <Link
                    to={`/lessons/${latestLesson.id}`}
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-2xl bg-mint-400 hover:bg-mint-300 text-slate-900 font-black text-xs sm:text-sm tactile-btn group"
                  >
                    <span>Start Learning Now</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="relative z-10 space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-accent-400 text-slate-900 border-2 border-slate-900 text-xs font-black">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>FluentEdge Academy</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-white">
                  Welcome to Your Learning Space
                </h2>
                <p className="text-xs sm:text-sm text-brand-100 leading-relaxed font-medium">
                  Explore the structured categories below to build daily fluency, master vocabulary, and practice conversations.
                </p>
              </div>
            )}

            {/* Geometric Bento Shapes */}
            <div className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-brand-500 border-2 border-slate-900/20 pointer-events-none" />
            <div className="absolute right-14 -top-12 w-28 h-28 rounded-3xl rotate-12 bg-white/10 border-2 border-white/15 pointer-events-none" />
          </div>

          {/* Explore Categories (2-Column Duotone Bento Grid) */}
          <section className="space-y-4">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-[11px] font-black uppercase tracking-widest text-brand-600">Curriculum</span>
                <h2 className="font-display text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  Explore Categories
                </h2>
              </div>
              <Link
                to="/lessons"
                className="text-xs font-extrabold text-slate-900 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border-2 border-slate-900 shadow-[0_2px_0_0_#0F172A] active:translate-y-[1px] active:shadow-none transition-all"
              >
                <span>View All Lessons</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {isLoading ? (
              <div className="py-16 text-center text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
                <span className="text-xs font-bold">Loading categories...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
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

        {/* Right Rail: Private AI Tutor */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <PrivateTutorCard />
        </aside>
      </div>
    </div>
  );
}
