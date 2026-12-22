import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { getProfileIconMeta } from '../lib/profileIcons';
import {
  Lesson,
  CategoryProgress,
  LessonCardProgress,
  ProgressSummary,
  LeaderboardEntry,
} from '../types/database';
import { formatLessonDisplayDate } from '../lib/dateUtils';
import {
  ArrowUpRight,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Radio,
  Clock,
  CheckCircle2,
  Lock,
  BookOpen,
  Trophy,
  Sparkles,
} from 'lucide-react';

/**
 * Extracts up to 3 crisp key phrases/headings from lesson HTML so each slab
 * previews real spoken-English items from that specific class.
 */
function extractLessonHighlights(html?: string | null): string[] {
  if (!html) return [];
  const matches: string[] = [];
  const regex = /<strong[^>]*>([\s\S]*?)<\/strong>|<h3[^>]*>([\s\S]*?)<\/h3>/gi;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(html)) !== null && matches.length < 12) {
    const raw = (m[1] || m[2] || '')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&#x20;|&\#32;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (
      raw.length >= 4 &&
      raw.length <= 48 &&
      !/^(meaning|question|example|tip|practice|note|yaad rakho|useful phrases)\s*:?$/i.test(raw) &&
      !matches.includes(raw)
    ) {
      matches.push(raw.replace(/:$/, ''));
    }
  }
  return matches.slice(0, 3);
}

export default function HomePage() {
  const { currentUser, isAdmin, isLoading: isAuthLoading } = useAuth();

  if (!isAuthLoading && currentUser && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const [categoryProgressList, setCategoryProgressList] = useState<CategoryProgress[]>([]);
  const [progressSummary, setProgressSummary] = useState<ProgressSummary | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progressMap, setProgressMap] = useState<Record<number, LessonCardProgress>>({});
  const [topClassmates, setTopClassmates] = useState<LeaderboardEntry[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [spotlightPos, setSpotlightPos] = useState({ x: 50, y: 50, active: false });

  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [progressRes, lessonsList, lessonProgMap, lbRes] = await Promise.all([
          currentUser ? api.getCategoryProgress().catch(() => null) : null,
          api.getLessons({ status: 1 }).catch(() => []),
          currentUser ? api.getLessonsProgress().catch(() => ({})) : Promise.resolve({}),
          currentUser ? api.getLeaderboard().catch(() => null) : Promise.resolve(null),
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
        if (lbRes?.leaderboard) {
          setTopClassmates(lbRes.leaderboard.slice(0, 3));
        }
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [currentUser]);

  const deckLessons = useMemo(() => {
    if (selectedSlug === 'all') return lessons;
    const cat = categoryProgressList.find((c) => c.slug === selectedSlug);
    if (!cat) return lessons;
    return lessons.filter((l) => l.category_id === cat.id || l.category?.slug === cat.slug);
  }, [lessons, categoryProgressList, selectedSlug]);

  const nextDueLesson = useMemo(() => {
    return lessons.find((l) => {
      const p = progressMap[l.id];
      const req = p?.requires_revision ?? (l.requires_revision !== false);
      return req && p && !p.is_fully_completed && p.current_stage > 0 && p.is_unlocked;
    });
  }, [lessons, progressMap]);

  useEffect(() => {
    setActiveIndex(0);
  }, [selectedSlug]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        setActiveIndex((i) => Math.min(deckLessons.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deckLessons.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (delta < -45) {
      setActiveIndex((i) => Math.min(deckLessons.length - 1, i + 1));
    } else if (delta > 45) {
      setActiveIndex((i) => Math.max(0, i - 1));
    }
    touchStartX.current = null;
  };

  const handleCenterMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpotlightPos({ x, y, active: true });
  };

  const overallPct = progressSummary?.overall_percentage ?? 0;
  const ringR = 24;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC - (overallPct / 100) * ringC;

  return (
    <div className="w-full min-h-[calc(100dvh-6rem)] flex flex-col justify-between px-4 sm:px-6 lg:px-8 py-4 sm:py-6 gap-5 overflow-x-hidden">
      {/* 1. Top Category Pill Stream */}
      <div className="w-full flex items-center justify-center">
        <div className="inline-flex items-center gap-1.5 overflow-x-auto max-w-full p-1.5 rounded-full holo-panel">
          <button
            type="button"
            onClick={() => setSelectedSlug('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
              selectedSlug === 'all'
                ? 'bg-gradient-to-r from-cyan-400 to-brand-500 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.35)]'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            All Stream ({lessons.length})
          </button>

          {categoryProgressList.map((cat) => {
            const active = selectedSlug === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedSlug(cat.slug)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-cyan-400 to-brand-500 text-slate-950 font-bold shadow-[0_0_20px_rgba(34,211,238,0.35)]'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>{cat.icon || '📚'}</span>
                <span>{cat.name}</span>
                {currentUser && cat.total_possible_reads > 0 && (
                  <span
                    className={`font-mono text-[10px] px-1.5 rounded-full tabular-nums ${
                      active ? 'bg-slate-950/15 text-slate-950' : 'bg-slate-200/70 dark:bg-white/10 text-slate-500 dark:text-cyan-300'
                    }`}
                  >
                    {cat.percentage}%
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Centerpiece: 3D-Perspective Horizontal Coverflow Slab Stage */}
      {isLoading ? (
        <div className="flex-1 flex items-center justify-center py-20 gap-2 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin text-brand-400" />
          <span className="text-xs font-mono uppercase tracking-widest">Synchronizing Spatial Deck...</span>
        </div>
      ) : deckLessons.length === 0 ? (
        <div className="flex-1 flex items-center justify-center py-16">
          <div className="holo-card p-10 text-center space-y-2 max-w-md">
            <p className="font-display text-base font-bold text-slate-900 dark:text-white">
              No lessons in this stream yet
            </p>
            <button
              type="button"
              onClick={() => setSelectedSlug('all')}
              className="mt-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-brand-500 text-slate-950 text-xs font-bold cursor-pointer"
            >
              Show All Lessons
            </button>
          </div>
        </div>
      ) : (
        <div
          className="relative flex-1 flex flex-col items-center justify-center select-none"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="relative w-full max-w-6xl h-[390px] sm:h-[420px] flex items-center justify-center"
            style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
          >
            {/* Left Arrow Control */}
            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              disabled={activeIndex === 0}
              aria-label="Previous lesson card"
              className="hidden sm:flex absolute left-1 lg:left-4 z-40 w-11 h-11 rounded-full holo-panel items-center justify-center text-slate-700 dark:text-white hover:border-cyan-400/60 hover:shadow-[0_0_24px_rgba(6,182,212,0.35)] disabled:opacity-25 disabled:pointer-events-none transition cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Right Arrow Control */}
            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.min(deckLessons.length - 1, i + 1))}
              disabled={activeIndex >= deckLessons.length - 1}
              aria-label="Next lesson card"
              className="hidden sm:flex absolute right-1 lg:right-4 z-40 w-11 h-11 rounded-full holo-panel items-center justify-center text-slate-700 dark:text-white hover:border-cyan-400/60 hover:shadow-[0_0_24px_rgba(6,182,212,0.35)] disabled:opacity-25 disabled:pointer-events-none transition cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Rendered 3D Slabs */}
            {deckLessons.map((lesson, idx) => {
              const offset = idx - activeIndex;
              if (Math.abs(offset) > 2) return null;

              const isCenter = offset === 0;
              const isLatest = selectedSlug === 'all' && idx === 0;
              const prog = progressMap[lesson.id];
              const requiresRev = prog?.requires_revision ?? (lesson.requires_revision !== false);
              const maxStages = prog?.max_stages ?? (requiresRev ? (lesson.revision_count || 4) : 1);
              const currentStage = prog?.current_stage ?? 0;
              const isCompleted = prog?.is_fully_completed ?? false;
              const isDue = Boolean(requiresRev && prog && !isCompleted && currentStage > 0 && prog.is_unlocked);
              const isLocked = Boolean(requiresRev && prog && !isCompleted && currentStage > 0 && !prog.is_unlocked);
              const highlights = isCenter ? extractLessonHighlights(lesson.content) : [];

              const translateX = offset * 62;
              const scale = isCenter ? 1 : Math.abs(offset) === 1 ? 0.83 : 0.67;
              const rotateY = offset * -19;
              const zIndex = 30 - Math.abs(offset) * 10;
              const opacity = isCenter ? 1 : Math.abs(offset) === 1 ? 0.7 : 0.3;

              return (
                <div
                  key={lesson.id}
                  onClick={() => {
                    if (!isCenter) setActiveIndex(idx);
                  }}
                  onMouseMove={isCenter ? handleCenterMouseMove : undefined}
                  onMouseLeave={isCenter ? () => setSpotlightPos((p) => ({ ...p, active: false })) : undefined}
                  style={{
                    transform: `translateX(${translateX}%) scale(${scale}) rotateY(${rotateY}deg)`,
                    zIndex,
                    opacity,
                    transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 400ms ease',
                  }}
                  className={`absolute w-[92%] sm:w-[510px] lg:w-[580px] h-[360px] sm:h-[385px] rounded-3xl overflow-hidden flex flex-col justify-between p-6 sm:p-7 ${
                    isCenter
                      ? 'bg-[#060914] text-white border border-cyan-400/45 shadow-[0_32px_96px_-18px_rgba(6,182,212,0.5)] cursor-default'
                      : 'bg-[#0b1020]/90 dark:bg-[#090e1c]/90 text-slate-200 border border-white/15 shadow-2xl cursor-pointer hover:border-cyan-400/40'
                  }`}
                >
                  {/* Cursor-Tracking Specular Glass Sheen */}
                  {isCenter && spotlightPos.active && (
                    <div
                      className="absolute inset-0 pointer-events-none transition-opacity duration-200"
                      style={{
                        background: `radial-gradient(360px circle at ${spotlightPos.x}% ${spotlightPos.y}%, rgba(34, 211, 238, 0.16), transparent 65%)`,
                      }}
                    />
                  )}

                  {/* Volumetric Aurora + Orbital Ring */}
                  <div
                    className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${
                      isCenter ? 'opacity-100' : 'opacity-30'
                    } bg-[radial-gradient(ellipse_75%_80%_at_95%_-10%,rgba(6,182,212,0.34),transparent),radial-gradient(ellipse_55%_60%_at_10%_110%,rgba(99,102,241,0.3),transparent)]`}
                  />
                  {isCenter && (
                    <>
                      <div className="absolute -right-16 -top-16 w-52 h-52 rounded-full border border-cyan-400/25 border-dashed animate-orbit-slow pointer-events-none" />
                      <span className="absolute top-3.5 left-3.5 w-2.5 h-2.5 border-t border-l border-cyan-400/55 pointer-events-none" />
                      <span className="absolute top-3.5 right-3.5 w-2.5 h-2.5 border-t border-r border-cyan-400/55 pointer-events-none" />
                      <span className="absolute bottom-3.5 left-3.5 w-2.5 h-2.5 border-b border-l border-cyan-400/55 pointer-events-none" />
                      <span className="absolute bottom-3.5 right-3.5 w-2.5 h-2.5 border-b border-r border-cyan-400/55 pointer-events-none" />
                    </>
                  )}

                  {/* Top Meta */}
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      {isLatest ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-400/20 border border-cyan-400/40 text-cyan-300 text-[10px] font-mono font-bold uppercase tracking-widest">
                          <Radio className="w-3 h-3 text-cyan-400 animate-pulse" />
                          <span>Latest Class</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-white/[0.08] border border-white/15 text-cyan-200 text-[10px] font-mono font-bold uppercase tracking-widest">
                          UNIT-{String(idx + 1).padStart(2, '0')}
                        </span>
                      )}

                      {lesson.category && (
                        <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-slate-200 text-[10px] font-medium">
                          {lesson.category.icon || '📚'} {lesson.category.name}
                        </span>
                      )}
                    </div>

                    <span className="text-[11px] font-mono text-cyan-200/75 tabular-nums shrink-0">
                      {formatLessonDisplayDate(lesson)}
                    </span>
                  </div>

                  {/* Middle Title + Live Extracted Key Phrases */}
                  <div className="relative z-10 space-y-3 my-auto">
                    <h2 className="font-display text-xl sm:text-2xl lg:text-[26px] font-bold tracking-tight leading-snug text-white line-clamp-2">
                      {lesson.title}
                    </h2>

                    {highlights.length > 0 ? (
                      <div className="space-y-1.5">
                        <div className="text-[9px] font-mono uppercase tracking-widest text-cyan-300/70 flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5" />
                          <span>Inside this class</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {highlights.map((phrase, pIdx) => (
                            <span
                              key={pIdx}
                              className="px-2.5 py-1 rounded-lg bg-white/[0.07] border border-white/10 text-[11px] font-medium text-slate-100 truncate max-w-[230px]"
                            >
                              {phrase}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs sm:text-sm text-slate-300/85 leading-relaxed line-clamp-2">
                        {lesson.topic ||
                          'Enter this spoken English session to practice natural phrases, sentence patterns, and live fluency.'}
                      </p>
                    )}
                  </div>

                  {/* Bottom Stage Telemetry + Action */}
                  <div className="relative z-10 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      {requiresRev && (
                        <div className="flex items-center gap-1.5">
                          {Array.from({ length: maxStages }).map((_, sIdx) => (
                            <span
                              key={sIdx}
                              className={`w-2.5 h-2.5 rounded-full ${
                                sIdx < currentStage
                                  ? 'bg-mint-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]'
                                  : isDue && sIdx === currentStage
                                  ? 'bg-amber-400 animate-pulse'
                                  : 'bg-white/15'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                      <span className="text-[11px] font-mono font-semibold">
                        {isCompleted ? (
                          <span className="inline-flex items-center gap-1 text-mint-300">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Mastered
                          </span>
                        ) : isDue ? (
                          <span className="inline-flex items-center gap-1 text-amber-300">
                            <Clock className="w-3.5 h-3.5" /> Revision Due
                          </span>
                        ) : isLocked ? (
                          <span className="inline-flex items-center gap-1 text-slate-400">
                            <Lock className="w-3.5 h-3.5" /> Cooldown
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-cyan-300">
                            <BookOpen className="w-3.5 h-3.5" /> Ready
                          </span>
                        )}
                      </span>
                    </div>

                    {isCenter ? (
                      <Link
                        to={`/lessons/${lesson.id}`}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-mint-400 hover:brightness-110 text-slate-950 font-display font-bold text-xs shadow-[0_0_24px_rgba(34,211,238,0.4)] holo-btn group"
                      >
                        <span>{isDue ? 'Revise Now' : isCompleted ? 'Review' : 'Enter Session'}</span>
                        <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </Link>
                    ) : (
                      <span className="text-[11px] font-mono text-cyan-300/80">Click to focus</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Bottom 3-Pod Spatial Telemetry Dock */}
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        {/* Left Pod: Mastery Arc & Next Due Action */}
        <div className="md:col-span-4 holo-card p-3.5 flex items-center justify-between gap-3">
          {currentUser && progressSummary ? (
            <>
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                  <svg className="w-14 h-14 -rotate-90" viewBox="0 0 60 60">
                    <circle
                      cx="30"
                      cy="30"
                      r={ringR}
                      fill="none"
                      stroke="currentColor"
                      className="text-slate-200 dark:text-white/10"
                      strokeWidth="5"
                    />
                    <circle
                      cx="30"
                      cy="30"
                      r={ringR}
                      fill="none"
                      stroke="url(#dockRingGrad)"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={ringC}
                      strokeDashoffset={ringOffset}
                    />
                    <defs>
                      <linearGradient id="dockRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#22d3ee" />
                        <stop offset="100%" stopColor="#34d399" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <span className="absolute font-mono text-[11px] font-bold text-slate-900 dark:text-white tabular-nums">
                    {overallPct}%
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                    Mastery Sync
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {progressSummary.total_lessons_mastered} Lessons Done
                  </div>
                </div>
              </div>

              {nextDueLesson ? (
                <Link
                  to={`/lessons/${nextDueLesson.id}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/35 text-[10px] font-mono font-bold text-amber-700 dark:text-amber-300 hover:bg-amber-500/25 shrink-0 transition"
                  title={`Revise: ${nextDueLesson.title}`}
                >
                  <Clock className="w-3 h-3 animate-pulse" />
                  <span>{progressSummary.total_revisions_due} DUE</span>
                </Link>
              ) : (
                <span className="px-2.5 py-1 rounded-full bg-mint-500/15 text-[10px] font-mono font-bold text-mint-700 dark:text-mint-300 shrink-0">
                  SYNCED
                </span>
              )}
            </>
          ) : (
            <div className="text-xs text-slate-400 font-mono">Fluency OS // 2050</div>
          )}
        </div>

        {/* Center Pod: Deck Scrubber & Full Grid Link */}
        <div className="md:col-span-4 holo-card p-3.5 flex flex-col items-center justify-center gap-2">
          <div className="w-full flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              <strong className="text-slate-900 dark:text-cyan-300">
                {deckLessons.length ? String(activeIndex + 1).padStart(2, '0') : '00'}
              </strong>{' '}
              / {String(deckLessons.length).padStart(2, '0')}
            </span>
            <Link
              to={selectedSlug === 'all' ? '/lessons' : `/lessons?category=${selectedSlug}`}
              className="inline-flex items-center gap-1 text-brand-600 dark:text-cyan-300 font-bold hover:underline"
            >
              <span>GRID VIEW</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="flex items-center justify-center gap-1.5 overflow-x-auto max-w-full py-0.5">
            {deckLessons.slice(0, 14).map((l, idx) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                title={l.title}
                aria-label={`Jump to lesson ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === activeIndex
                    ? 'w-7 bg-gradient-to-r from-cyan-400 to-brand-500 shadow-[0_0_10px_rgba(34,211,238,0.5)]'
                    : 'w-1.5 bg-slate-300 dark:bg-white/20 hover:bg-cyan-400/60'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Right Pod: Live Top-3 Classmates Pulse */}
        <Link
          to="/leaderboard"
          className="md:col-span-4 holo-card p-3.5 flex items-center justify-between gap-3 hover:border-cyan-400/45 transition group"
        >
          {topClassmates.length > 0 ? (
            <>
              <div className="space-y-1 min-w-0">
                <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400 flex items-center gap-1">
                  <Trophy className="w-3 h-3 text-amber-400" />
                  <span>Class Pulse</span>
                </div>
                <div className="flex items-center -space-x-2">
                  {topClassmates.map((student) => {
                    const meta = getProfileIconMeta(student.profile_icon);
                    return (
                      <div
                        key={student.id}
                        title={`#${student.rank} ${student.name} (${student.overall_percentage}%)`}
                        className={`w-8 h-8 rounded-full border-2 border-white dark:border-[#0b1020] flex items-center justify-center text-sm shadow-sm ${meta.color}`}
                      >
                        {meta.emoji}
                      </div>
                    );
                  })}
                  <span className="pl-3 text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                    #{topClassmates[0].rank} {topClassmates[0].name.split(' ')[0]} ({topClassmates[0].overall_percentage}%)
                  </span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 shrink-0 transition-colors" />
            </>
          ) : (
            <div className="flex items-center justify-between w-full text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-400" />
                <span>View Class Leaderboard</span>
              </span>
              <ArrowUpRight className="w-4 h-4" />
            </div>
          )}
        </Link>
      </div>
    </div>
  );
}
