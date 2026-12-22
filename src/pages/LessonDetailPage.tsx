import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { Lesson } from '../types/database';
import { formatLessonDisplayDate } from '../lib/dateUtils';
import LessonSidebar from '../components/sidebar/LessonSidebar';
import StudentActions from '../components/lessons/StudentActions';
import { ArrowLeft, ArrowRight, Calendar, Loader2, Maximize2, Minimize2 } from 'lucide-react';

export default function LessonDetailPage() {
  const { id } = useParams<{ id: string }>();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [previousLesson, setPreviousLesson] = useState<Pick<Lesson, 'id' | 'title' | 'lesson_date'> | null>(null);
  const [nextLesson, setNextLesson] = useState<Pick<Lesson, 'id' | 'title' | 'lesson_date'> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [focusMode, setFocusMode] = useState(false);
  const [readProgress, setReadProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setReadProgress(100);
      } else {
        setReadProgress(Math.min(100, Math.max(0, Math.round((scrollTop / maxScroll) * 100))));
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [id, isLoading]);

  useEffect(() => {
    async function load() {
      if (!id) return;
      setIsLoading(true);
      try {
        const res = await api.getLessonDetail(id);
        setLesson(res.lesson);
        setPreviousLesson(res.previousLesson);
        setNextLesson(res.nextLesson);
      } finally {
        setIsLoading(false);
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    load();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center gap-2 text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
        <span className="text-xs font-semibold">Loading lesson content...</span>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="max-w-2xl mx-auto my-16 p-8 bg-white border border-slate-200 rounded-3xl text-center space-y-4">
        <h1 className="text-xl font-bold text-slate-900">Lesson Not Found</h1>
        <p className="text-xs text-slate-500">The lesson you are looking for may have been moved or unpublished.</p>
        <Link
          to="/lessons"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Classes</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Live Reading Progress Laser */}
      <div className="fixed top-0 left-0 right-0 h-[3px] z-50 bg-transparent pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 via-brand-400 to-mint-400 shadow-[0_0_12px_rgba(34,211,238,0.65)] transition-all duration-150"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      {/* Top Back Link & Glass Reading Header Card */}
      <div className="holo-card p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to={lesson.category ? `/lessons?category=${lesson.category.slug}` : '/lessons'}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100/80 dark:bg-white/5 hover:bg-slate-200/70 dark:hover:bg-white/10 border border-slate-200/80 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to {lesson.category ? lesson.category.name : 'Lessons'}</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-brand-500/15 text-brand-700 dark:text-cyan-300 border border-brand-500/25">
              <span>{lesson.category?.icon || '📚'}</span>
              <span>{lesson.category?.name || 'Lesson'}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint-500/15 border border-mint-500/25 text-[11px] text-mint-700 dark:text-mint-300 font-mono font-semibold">
              <Calendar className="w-3 h-3" />
              <span>{formatLessonDisplayDate(lesson)}</span>
            </span>

            <button
              type="button"
              onClick={() => setFocusMode((f) => !f)}
              className={`hidden lg:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                focusMode
                  ? 'bg-gradient-to-r from-cyan-400 to-brand-500 text-slate-950 border-transparent'
                  : 'bg-slate-100/80 dark:bg-white/5 text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-white/10 hover:border-cyan-400/40'
              }`}
              title={focusMode ? 'Show Study Sidebar' : 'Expand Reading Theater'}
            >
              {focusMode ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
              <span>{focusMode ? 'Exit Focus' : 'Focus Mode'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight leading-tight">
            {lesson.title}
          </h1>

          {/* Student Action Buttons */}
          <div className="shrink-0">
            <StudentActions
              lessonId={lesson.id}
              lessonTitle={lesson.title}
              lessonContent={lesson.content || ''}
            />
          </div>
        </div>
      </div>

      {/* Main Content Layout: Article on Left, 3-in-1 Study Sidebar on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Lesson Article */}
        <article className={`${focusMode ? 'lg:col-span-12 max-w-4xl mx-auto w-full' : 'lg:col-span-7'} holo-card p-6 sm:p-8 space-y-6`}>
          {/* Lesson Body */}
          <div
            className="prose prose-slate max-w-none text-slate-700 dark:text-slate-200 text-[15px] leading-relaxed
              prose-headings:text-slate-900 prose-headings:font-display prose-headings:font-bold
              prose-blockquote:border-l-4 prose-blockquote:border-brand-500 prose-blockquote:bg-brand-50/70 prose-blockquote:py-2 prose-blockquote:px-4 prose-blockquote:rounded-r-xl
              prose-ul:list-disc prose-li:my-1"
            dangerouslySetInnerHTML={{ __html: lesson.content || '<p>No content provided.</p>' }}
          />

          {/* Bottom Prev / Next Nav */}
          <div className="pt-6 border-t border-slate-200/70 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {previousLesson ? (
              <Link
                to={`/lessons/${previousLesson.id}`}
                className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-white/5 hover:border-brand-400/50 text-xs font-semibold text-slate-800 dark:text-slate-200 transition group"
              >
                <ArrowLeft className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-brand-500 group-hover:-translate-x-0.5 transition-transform" />
                <div className="text-left min-w-0">
                  <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">Previous</span>
                  <span className="line-clamp-1">{previousLesson.title}</span>
                </div>
              </Link>
            ) : (
              <div />
            )}

            {nextLesson ? (
              <Link
                to={`/lessons/${nextLesson.id}`}
                className="flex items-center justify-end gap-3 p-3.5 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-white/5 hover:border-brand-400/50 text-xs font-semibold text-slate-800 dark:text-slate-200 transition group"
              >
                <div className="text-right min-w-0">
                  <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">Next</span>
                  <span className="line-clamp-1">{nextLesson.title}</span>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            ) : (
              <div />
            )}
          </div>
        </article>

        {/* Right Column: Permanently Open 3-in-1 Study Sidebar */}
        {!focusMode && (
          <div className="lg:col-span-5 sticky top-20">
            <LessonSidebar lesson={lesson} />
          </div>
        )}
      </div>
    </div>
  );
}
