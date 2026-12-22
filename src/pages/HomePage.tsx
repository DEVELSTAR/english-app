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
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Main Column: Featured Latest Class + Categories */}
        <div className="lg:col-span-8 space-y-6">
          {/* Featured Latest Class Luminous Glass Card */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-brand-700 to-violet-900 text-white p-5 sm:p-6 border border-white/20 shadow-xl shadow-brand-600/15">
            {latestLesson ? (
              <div className="relative z-10 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-mint-400/20 border border-mint-300/40 text-mint-200 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">
                    <Sparkles className="w-3 h-3 text-mint-300" />
                    <span>Latest Class</span>
                  </span>
                  {latestLesson.category && (
                    <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-white text-[10px] font-semibold backdrop-blur-sm">
                      {latestLesson.category.icon || '📚'} {latestLesson.category.name}
                    </span>
                  )}
                  <span className="text-[11px] text-brand-100/80 font-mono">
                    • {formatLessonDisplayDate(latestLesson)}
                  </span>
                </div>

                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight leading-snug text-white">
                  {latestLesson.title}
                </h2>

                <p className="text-xs text-brand-100/90 leading-relaxed max-w-2xl line-clamp-2">
                  {latestLesson.topic ||
                    'Jump into today’s spoken English practice, master natural sentence patterns, and practice with Akib Sir.'}
                </p>

                <div className="pt-1">
                  <Link
                    to={`/lessons/${latestLesson.id}`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-mint-400 hover:bg-mint-300 text-slate-950 font-bold text-xs shadow-lg shadow-mint-500/25 glass-btn group"
                  >
                    <span>Start Learning Now</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="relative z-10 space-y-2.5">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-mint-400/20 border border-mint-300/40 text-mint-200 text-[10px] font-bold uppercase tracking-wider">
                  <Sparkles className="w-3 h-3" />
                  <span>FluentEdge Academy</span>
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Welcome to Your Learning Space
                </h2>
                <p className="text-xs text-brand-100/90 leading-relaxed">
                  Explore the structured categories below to build daily fluency, master vocabulary, and practice conversations.
                </p>
              </div>
            )}

            {/* Ambient Mesh Orbs */}
            <div className="absolute -right-12 -bottom-16 w-52 h-52 rounded-full bg-mint-400/20 blur-3xl pointer-events-none" />
            <div className="absolute right-16 -top-16 w-44 h-44 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          </div>

          {/* Categories Glass Grid */}
          <section>
            {isLoading ? (
              <div className="py-16 text-center text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-brand-500" />
                <span className="text-xs font-semibold">Loading categories...</span>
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
        <aside className="lg:col-span-4 lg:sticky lg:top-6">
          <PrivateTutorCard />
        </aside>
      </div>
    </div>
  );
}
