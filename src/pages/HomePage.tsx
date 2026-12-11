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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-8">
      {/* 1. Magazine Hero Spread: Latest Class + Akib Sir Classroom Check-In */}
      <section className={`grid grid-cols-1 ${currentUser ? 'lg:grid-cols-12' : ''} gap-6 items-stretch`}>
        {/* Latest Class Spotlight */}
        <div
          className={`${
            currentUser ? 'lg:col-span-7' : ''
          } relative overflow-hidden rounded-[2rem] bg-[#111C18] text-[#FAF7F2] p-7 sm:p-10 shadow-[0_14px_40px_rgba(17,28,24,0.16)] border border-[#233830] flex flex-col justify-between`}
        >
          {latestLesson ? (
            <div className="relative z-10 space-y-5">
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

              <h1 className="font-serif text-2xl sm:text-4xl font-bold tracking-tight leading-[1.15] text-[#FAF7F2]">
                {latestLesson.title}
              </h1>

              <p className="text-xs sm:text-sm text-[#D6CEC0] leading-relaxed max-w-xl line-clamp-2">
                {latestLesson.topic ||
                  'Jump into today’s spoken English practice, master natural sentence patterns, and practice with Akib Sir.'}
              </p>

              <div className="pt-2">
                <Link
                  to={`/lessons/${latestLesson.id}`}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-brand-500 hover:bg-brand-400 text-[#022c22] font-extrabold text-xs sm:text-sm border-b-[3px] border-brand-800 active:border-b active:translate-y-[2px] transition-all group"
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
              <h1 className="font-serif text-2xl sm:text-4xl font-bold tracking-tight text-[#FAF7F2]">
                Welcome to Your Learning Space
              </h1>
              <p className="text-xs sm:text-sm text-[#D6CEC0] leading-relaxed">
                Explore the structured categories below to build daily fluency, master vocabulary, and practice conversations.
              </p>
            </div>
          )}

          <div className="absolute -right-16 -bottom-20 w-72 h-72 bg-brand-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute right-24 -top-16 w-48 h-48 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />
        </div>

        {/* Akib Sir Check-In Card */}
        {currentUser && (
          <div className="lg:col-span-5 flex">
            <div className="w-full flex">
              <TeacherReminderBanner />
            </div>
          </div>
        )}
      </section>

      {/* 2. Mastery Summary Strip (Logged-in Students) */}
      {currentUser && progressSummary && (
        <section className="bg-[#FFFDF9] rounded-[1.75rem] border-[1.5px] border-[#E5DDD0] shadow-[0_3px_14px_rgba(24,24,27,0.04)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Circular Mastery Ring */}
            <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
              <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                <circle
                  cx="28"
                  cy="28"
                  r="22"
                  fill="none"
                  stroke="#E5DDD0"
                  strokeWidth="5"
                />
                <circle
                  cx="28"
                  cy="28"
                  r="22"
                  fill="none"
                  stroke={overallPct === 100 ? '#059669' : '#10b981'}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <span className="absolute text-xs font-black font-mono text-[#18181B]">
                {overallPct}%
              </span>
            </div>

            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-brand-700">
                Spaced Repetition Mastery
              </div>
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#18181B]">
                Your Learning Overview
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-brand-50 border border-brand-200 text-xs font-bold text-brand-800">
              <CheckCircle2 className="w-4 h-4 text-brand-600" />
              <span>{progressSummary.total_lessons_mastered} Mastered</span>
            </div>

            {progressSummary.total_revisions_due > 0 && (
              <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-amber-500 text-white border-b-[3px] border-amber-700 text-xs font-extrabold">
                <Clock className="w-4 h-4" />
                <span>
                  {progressSummary.total_revisions_due}{' '}
                  {progressSummary.total_revisions_due === 1 ? 'Revision Due' : 'Revisions Due'}
                </span>
              </div>
            )}

            <Link
              to="/leaderboard"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#18181B] hover:bg-[#27272A] text-[#FAF7F2] border-b-[3px] border-black text-xs font-extrabold transition"
            >
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>Class Leaderboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      )}

      {/* 3. Category Performance Grid */}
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
          <div className="py-16 text-center text-slate-400 flex items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
            <span className="text-xs font-semibold">Loading categories...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {categoryProgressList.map((cat) => (
              <CategoryPerformanceCard
                key={cat.id}
                progress={cat}
                isLoggedIn={Boolean(currentUser)}
              />
            ))}

            {/* My Study Notes Card */}
            {currentUser && (
              <Link
                to="/notes"
                className="relative bg-white rounded-3xl border border-slate-200/80 shadow-[0_2px_8px_rgba(15,23,42,0.04)] overflow-hidden hover:border-amber-300 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 group flex flex-col justify-between"
              >
                <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 to-yellow-400" />
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                        📝
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200/60">
                        {notesCount} {notesCount === 1 ? 'Note' : 'Notes'}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 group-hover:text-amber-600 transition-colors line-clamp-1">
                        My Study Notes
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                        Personal vocabulary rules, phrases, shared notes, and saved revisions.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="p-3 rounded-2xl bg-amber-50/50 border border-amber-100/80 flex items-center gap-2 text-xs font-semibold text-amber-800">
                      <BookOpen className="w-3.5 h-3.5 text-amber-600" />
                      <span>Active learning notebook</span>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold text-amber-600 group-hover:text-amber-700">
                      <span>Open Notes</span>
                      <span className="w-6 h-6 rounded-full bg-amber-50 group-hover:bg-amber-500 group-hover:text-white flex items-center justify-center transition-colors">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            )}
          </div>
        )}
      </section>

      {/* 4. Bottom Section: 1-on-1 Private AI Tutor */}
      <section className="pt-2">
        <PrivateTutorCard />
      </section>
    </div>
  );
}
