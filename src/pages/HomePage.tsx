import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Lesson, CategoryProgress, ProgressSummary } from '../types/database';
import { formatLessonDisplayDate } from '../lib/dateUtils';
import { Sparkles, ArrowRight, Loader2, Clock, BookOpen, Trophy, CheckCircle2 } from 'lucide-react';
import CategoryPerformanceCard from '../components/home/CategoryPerformanceCard';
import PrivateTutorCard from '../components/home/PrivateTutorCard';
import TeacherReminderBanner from '../components/home/TeacherReminderBanner';

export default function HomePage() {
  const { currentUser, isAdmin, isLoading: isAuthLoading } = useAuth();

  if (!isAuthLoading && currentUser && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const [categoryProgressList, setCategoryProgressList] = useState<CategoryProgress[]>([]);
  const [progressSummary, setProgressSummary] = useState<ProgressSummary | null>(null);
  const [latestLesson, setLatestLesson] = useState<Lesson | null>(null);
  const [notesCount, setNotesCount] = useState(0);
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

        if (lessonsList && lessonsList.length > 0) {
          setLatestLesson(lessonsList[0]);
        }

        if (currentUser) {
          try {
            const notes = await api.getNotes();
            setNotesCount(notes.length);
          } catch {
            // ignore
          }
        }
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [currentUser]);

  const overallPct = progressSummary?.overall_percentage ?? 0;
  const ringCircumference = 2 * Math.PI * 22;
  const ringOffset = ringCircumference - (overallPct / 100) * ringCircumference;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      {/* 1. Editorial Masthead & Live Mastery Bar */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#E5DDD0]">
        <div className="space-y-1">
          <div className="text-[11px] font-extrabold uppercase tracking-widest text-brand-700">
            FluentEdge • Daily Fluency Studio
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#18181B] tracking-tight">
            {currentUser ? `Welcome back, ${currentUser.name.split(' ')[0]}` : 'Master Spoken English'}
          </h1>
        </div>

        {currentUser && progressSummary && (
          <div className="flex flex-wrap items-center gap-3">
            {/* Compact Mastery Ring Pill */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#FFFDF9] border-[1.5px] border-[#E5DDD0]">
              <div className="relative w-9 h-9 flex items-center justify-center shrink-0">
                <svg className="w-9 h-9 -rotate-90" viewBox="0 0 56 56">
                  <circle cx="28" cy="28" r="22" fill="none" stroke="#E5DDD0" strokeWidth="6" />
                  <circle
                    cx="28"
                    cy="28"
                    r="22"
                    fill="none"
                    stroke="#059669"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                  />
                </svg>
                <span className="absolute text-[9px] font-black font-mono text-[#18181B]">
                  {overallPct}%
                </span>
              </div>
              <div className="leading-tight">
                <div className="text-[10px] font-bold text-[#71717A] uppercase">Mastery</div>
                <div className="text-xs font-extrabold text-[#18181B]">{progressSummary.total_lessons_mastered} Done</div>
              </div>
            </div>

            {progressSummary.total_revisions_due > 0 && (
              <Link
                to="/lessons"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-amber-500 text-white border-b-[3px] border-amber-700 text-xs font-extrabold"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {progressSummary.total_revisions_due}{' '}
                  {progressSummary.total_revisions_due === 1 ? 'Revision Due' : 'Revisions Due'}
                </span>
              </Link>
            )}

            <Link
              to="/notes"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-[#FFFDF9] hover:bg-[#F2ECE1] border-[1.5px] border-[#E5DDD0] text-xs font-bold text-[#18181B] transition"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-600" />
              <span>Notes ({notesCount})</span>
            </Link>

            <Link
              to="/leaderboard"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#18181B] hover:bg-[#27272A] text-[#FAF7F2] border-b-[3px] border-black text-xs font-extrabold transition"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>Leaderboard</span>
            </Link>
          </div>
        )}
      </section>

      {/* 2. Asymmetric 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left Main Column: Featured Latest Class + Categories */}
        <div className="lg:col-span-8 space-y-8">
          {/* Featured Latest Class */}
          <div className="relative overflow-hidden rounded-[2rem] bg-[#111C18] text-[#FAF7F2] p-7 sm:p-9 shadow-[0_14px_40px_rgba(17,28,24,0.16)] border border-[#233830]">
            {latestLesson ? (
              <div className="relative z-10 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-[#18181B] text-[11px] font-extrabold uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Latest Class</span>
                  </span>
                  {latestLesson.category && (
                    <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#FAF7F2] text-[11px] font-bold">
                      {latestLesson.category.icon || '📚'} {latestLesson.category.name}
                    </span>
                  )}
                  <span className="text-[11px] text-emerald-300/90 font-mono">
                    • {formatLessonDisplayDate(latestLesson)}
                  </span>
                </div>

                <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight leading-[1.18] text-[#FAF7F2]">
                  {latestLesson.title}
                </h2>

                <p className="text-xs sm:text-sm text-[#D6CEC0] leading-relaxed max-w-xl line-clamp-2">
                  {latestLesson.topic ||
                    'Jump into today’s spoken English practice, master natural sentence patterns, and practice with Akib Sir.'}
                </p>

                <div className="pt-2">
                  <Link
                    to={`/lessons/${latestLesson.id}`}
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-2xl bg-brand-500 hover:bg-brand-400 text-[#022c22] font-extrabold text-xs sm:text-sm border-b-[3px] border-brand-800 active:border-b active:translate-y-[2px] transition-all group"
                  >
                    <span>Start Learning Now</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="relative z-10 space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 border border-brand-400/30 text-brand-200 text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-brand-400" />
                  <span>FluentEdge English Academy</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[#FAF7F2]">
                  Welcome to Your Learning Space
                </h2>
                <p className="text-xs sm:text-sm text-[#D6CEC0] leading-relaxed">
                  Explore the structured categories below to build daily fluency, master vocabulary, and practice conversations.
                </p>
              </div>
            )}

            <div className="absolute -right-16 -bottom-20 w-72 h-72 bg-brand-500/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute right-24 -top-16 w-48 h-48 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />
          </div>

          {/* Explore Categories (2-Column Editorial Grid) */}
          <section className="space-y-4">
            <div className="flex items-end justify-between border-b border-[#E5DDD0] pb-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-700">Curriculum</span>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#18181B] tracking-tight">
                  Explore Categories
                </h2>
              </div>
              <Link
                to="/lessons"
                className="text-xs font-extrabold text-brand-700 hover:text-brand-800 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F2ECE1] hover:bg-[#E5DDD0] transition"
              >
                <span>View All Lessons</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {isLoading ? (
              <div className="py-16 text-center text-[#71717A] flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
                <span className="text-xs font-semibold">Loading categories...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

        {/* Right Rail: Akib Sir Check-In + Private AI Tutor */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          {currentUser && <TeacherReminderBanner />}
          <PrivateTutorCard />
        </aside>
      </div>
    </div>
  );
}
