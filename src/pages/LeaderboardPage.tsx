import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { LeaderboardEntry, Category } from '../types/database';
import { getProfileIconMeta } from '../lib/profileIcons';
import { formatTimeAgo } from '../lib/dateUtils';
import ProgressHistoryChart from '../components/leaderboard/ProgressHistoryChart';
import TypingProgressChart from '../components/leaderboard/TypingProgressChart';
import {
  Trophy,
  Crown,
  Medal,
  Award,
  BookCheck,
  FileText,
  MessageSquare,
  Loader2,
  Sparkles,
  Zap,
} from 'lucide-react';

function getOrdinal(n: number) {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  if (n % 10 === 1) return `${n}st`;
  if (n % 10 === 2) return `${n}nd`;
  if (n % 10 === 3) return `${n}rd`;
  return `${n}th`;
}

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [categories, setCategories] = useState<Pick<Category, 'id' | 'name' | 'slug' | 'icon'>[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | undefined>(undefined);
  const [currentUserRank, setCurrentUserRank] = useState<number | null>(null);
  const [totalStudents, setTotalStudents] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const res = await api.getLeaderboard(selectedCategoryId);
        setLeaderboard(res.leaderboard);
        setCategories(res.categories);
        setCurrentUserRank(res.current_user_rank);
        setTotalStudents(res.total_students);
      } catch (err) {
        console.error('Failed to load leaderboard:', err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [selectedCategoryId]);

  const currentUserEntry = leaderboard.find((e) => e.is_current_user) || null;
  const first = leaderboard[0] || null;
  const second = leaderboard[1] || null;
  const third = leaderboard[2] || null;

  const topNoteTaker = leaderboard.length
    ? [...leaderboard].sort((a, b) => b.notes_count - a.notes_count)[0]
    : null;
  const mostActiveDiscusser = leaderboard.length
    ? [...leaderboard].sort((a, b) => b.comments_count - a.comments_count)[0]
    : null;

  const renderAvatar = (entry: LeaderboardEntry, sizeClass = 'w-12 h-12 text-xl') => {
    const meta = getProfileIconMeta(entry.profile_icon);
    return (
      <div
        className={`${sizeClass} rounded-2xl flex items-center justify-center font-bold shadow-sm shrink-0 ${meta.color}`}
      >
        {meta.emoji}
      </div>
    );
  };

  const readsGapToFirst =
    currentUserEntry && first && currentUserEntry.rank > 1
      ? first.completed_reads - currentUserEntry.completed_reads
      : 0;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      {/* 1. Hero Header & Personal Standing */}
      <section className="relative overflow-hidden rounded-3xl bg-[#050814] text-white p-6 sm:p-8 border border-cyan-400/25 shadow-[0_24px_80px_-20px_rgba(6,182,212,0.3)]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_80%_at_90%_-10%,rgba(6,182,212,0.32),transparent),radial-gradient(ellipse_55%_60%_at_10%_110%,rgba(99,102,241,0.25),transparent)] pointer-events-none animate-pulse-glow" />
        <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full border border-cyan-400/20 border-dashed animate-orbit-slow pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-400/15 border border-cyan-400/35 text-cyan-300 text-[10px] font-mono font-bold uppercase tracking-widest">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>Telemetry // Rankings</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Class Leaderboard
            </h1>

            <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed">
              Track your position, compare spaced-repetition reads with classmates, and climb to the top.
            </p>
          </div>

          {currentUserEntry && (
            <div className="bg-white/[0.06] backdrop-blur-xl border border-cyan-400/20 rounded-2xl p-4 sm:p-5 flex items-center gap-4 shrink-0">
              {renderAvatar(currentUserEntry, 'w-12 h-12 text-xl border border-cyan-400/35')}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-cyan-200/80">
                    Your Position
                  </span>
                  {currentUserRank === 1 ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-mint-400/20 text-mint-300 border border-mint-400/35">
                      Leading!
                    </span>
                  ) : readsGapToFirst > 0 ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/10 text-slate-200">
                      {readsGapToFirst} {readsGapToFirst === 1 ? 'read' : 'reads'} behind #1
                    </span>
                  ) : null}
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-bold text-white font-mono tabular-nums">
                    {currentUserRank ? getOrdinal(currentUserRank) : '—'}
                  </span>
                  <span className="text-xs text-slate-400">of {totalStudents} students</span>
                </div>

                <div className="flex items-center gap-3 text-xs font-medium text-cyan-300 font-mono tabular-nums">
                  <span>{currentUserEntry.overall_percentage}% Mastery</span>
                  <span>•</span>
                  <span>{currentUserEntry.completed_reads} Reads</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. Category Filter Pills */}
      <section className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedCategoryId(undefined)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer border ${
            selectedCategoryId === undefined
              ? 'bg-gradient-to-r from-cyan-400 to-brand-500 text-slate-950 border-transparent shadow-[0_0_16px_rgba(34,211,238,0.3)]'
              : 'holo-panel text-slate-700 dark:text-slate-300 hover:border-cyan-400/40'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Overall</span>
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategoryId(cat.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer border ${
              selectedCategoryId === cat.id
                ? 'bg-gradient-to-r from-cyan-400 to-brand-500 text-slate-950 border-transparent shadow-[0_0_16px_rgba(34,211,238,0.3)]'
                : 'holo-panel text-slate-700 dark:text-slate-300 hover:border-cyan-400/40'
            }`}
          >
            <span>{cat.icon || '📚'}</span>
            <span>{cat.name}</span>
          </button>
        ))}
      </section>

      {isLoading ? (
        <div className="py-20 text-center text-slate-400 flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
          <span className="text-xs font-semibold">Loading leaderboard...</span>
        </div>
      ) : leaderboard.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center text-slate-500 border border-slate-200 text-xs">
          No student progress recorded yet.
        </div>
      ) : (
        <>
          {/* 3. Class Highlights Strip */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {first && (
              <div className="glass-card p-4 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/25 text-amber-500 flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Top Mastery
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {first.name} • {first.overall_percentage}%
                  </div>
                </div>
              </div>
            )}

            {topNoteTaker && (
              <div className="glass-card p-4 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-brand-500/15 border border-brand-500/25 text-brand-500 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Top Note-Taker
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {topNoteTaker.name} • {topNoteTaker.notes_count} Notes
                  </div>
                </div>
              </div>
            )}

            {mostActiveDiscusser && (
              <div className="glass-card p-4 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-mint-500/15 border border-mint-500/25 text-mint-500 flex items-center justify-center shrink-0">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Most Active in Discussion
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {mostActiveDiscusser.name} • {mostActiveDiscusser.comments_count} Comments
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* 4. Competition Arena 2-Column Split: Standings & Podium (Left) + Progress Graphs (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-6">
              {/* Stepped Olympic Podium */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Crown className="w-5 h-5 text-amber-500" />
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                      Top Performers
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 items-end">
              {/* 2nd Place */}
              {second && (
                <div className="flex flex-col">
                  <div
                    className={`glass-card rounded-b-none p-2.5 sm:p-5 border-b-0 flex flex-col items-center text-center space-y-1.5 sm:space-y-3 ${
                      second.is_current_user
                        ? 'border-brand-500/60 ring-2 ring-brand-500/20'
                        : ''
                    }`}
                  >
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 text-[10px] sm:text-[11px] font-bold border border-slate-200/80 dark:border-white/10">
                      <Medal className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-slate-500 dark:text-slate-300" />
                      <span>2nd</span>
                    </span>

                    {renderAvatar(second, 'w-10 h-10 sm:w-14 sm:h-14 text-lg sm:text-2xl')}

                    <div className="w-full min-w-0">
                      <h3 className="text-xs sm:text-base font-bold text-slate-900 dark:text-white truncate">
                        {second.name}
                      </h3>
                      {second.is_current_user && (
                        <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-brand-600 text-white">
                          You
                        </span>
                      )}
                    </div>

                    <div className="w-full pt-1.5 sm:pt-2 border-t border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row items-center justify-around gap-0.5 text-xs">
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white font-mono text-xs sm:text-base">
                          {second.overall_percentage}%
                        </div>
                        <div className="hidden sm:block text-[10px] text-slate-400 font-semibold">Mastery</div>
                      </div>
                      <div className="hidden sm:block h-6 w-px bg-slate-200/70 dark:bg-white/10" />
                      <div>
                        <div className="font-bold text-brand-600 dark:text-brand-400 font-mono text-xs sm:text-base">
                          {second.completed_reads} <span className="sm:hidden text-[9px] font-semibold text-slate-400">reads</span>
                        </div>
                        <div className="hidden sm:block text-[10px] text-slate-400 font-semibold">Reads</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex h-7 sm:h-10 rounded-b-2xl bg-slate-200/80 dark:bg-slate-800 border border-t-0 border-slate-300/80 dark:border-white/10 items-center justify-center font-bold font-mono text-slate-700 dark:text-slate-200 text-xs sm:text-sm">
                    #2
                  </div>
                </div>
              )}

              {/* 1st Place (Tallest Center Pedestal) */}
              {first && (
                <div className="flex flex-col">
                  <div
                    className={`glass-card rounded-b-none p-3 sm:p-6 border-b-0 bg-gradient-to-b from-amber-500/15 via-white/75 to-white/75 dark:from-amber-500/20 dark:via-slate-900/75 dark:to-slate-900/75 flex flex-col items-center text-center space-y-1.5 sm:space-y-3 ${
                      first.is_current_user
                        ? 'border-amber-400/70 ring-2 ring-amber-400/25'
                        : 'border-amber-400/50'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full bg-amber-500 text-slate-950 text-[10px] sm:text-[11px] font-bold shadow-xs">
                      <Crown className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      <span>1st</span>
                    </span>

                    {renderAvatar(first, 'w-12 h-12 sm:w-16 sm:h-16 text-xl sm:text-3xl ring-2 ring-amber-400/50')}

                    <div className="w-full min-w-0">
                      <h3 className="text-xs sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                        {first.name}
                      </h3>
                      {first.is_current_user && (
                        <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-brand-600 text-white">
                          You
                        </span>
                      )}
                    </div>

                    <div className="w-full pt-1.5 sm:pt-3 border-t border-amber-500/20 flex flex-col sm:flex-row items-center justify-around gap-0.5 text-xs">
                      <div>
                        <div className="font-bold text-amber-600 dark:text-amber-400 font-mono text-sm sm:text-lg">
                          {first.overall_percentage}%
                        </div>
                        <div className="hidden sm:block text-[10px] text-slate-500 dark:text-slate-400 font-semibold">Mastery</div>
                      </div>
                      <div className="hidden sm:block h-7 w-px bg-amber-500/20" />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white font-mono text-xs sm:text-lg">
                          {first.completed_reads} <span className="sm:hidden text-[9px] font-semibold text-slate-400">reads</span>
                        </div>
                        <div className="hidden sm:block text-[10px] text-slate-500 dark:text-slate-400 font-semibold">Reads</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex h-11 sm:h-16 rounded-b-2xl bg-gradient-to-b from-amber-400 to-amber-500 border border-t-0 border-amber-400 items-center justify-center font-bold font-mono text-slate-950 text-sm sm:text-base shadow-md">
                    #1
                  </div>
                </div>
              )}

              {/* 3rd Place */}
              {third && (
                <div className="flex flex-col">
                  <div
                    className={`glass-card rounded-b-none p-2.5 sm:p-5 border-b-0 flex flex-col items-center text-center space-y-1.5 sm:space-y-3 ${
                      third.is_current_user
                        ? 'border-brand-500/60 ring-2 ring-brand-500/20'
                        : 'border-orange-400/30'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-700 dark:text-orange-300 text-[10px] sm:text-[11px] font-bold border border-orange-500/25">
                      <Award className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-orange-500" />
                      <span>3rd</span>
                    </span>

                    {renderAvatar(third, 'w-10 h-10 sm:w-14 sm:h-14 text-lg sm:text-2xl')}

                    <div className="w-full min-w-0">
                      <h3 className="text-xs sm:text-base font-bold text-slate-900 dark:text-white truncate">
                        {third.name}
                      </h3>
                      {third.is_current_user && (
                        <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-brand-600 text-white">
                          You
                        </span>
                      )}
                    </div>

                    <div className="w-full pt-1.5 sm:pt-2 border-t border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row items-center justify-around gap-0.5 text-xs">
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white font-mono text-xs sm:text-base">
                          {third.overall_percentage}%
                        </div>
                        <div className="hidden sm:block text-[10px] text-slate-400 font-semibold">Mastery</div>
                      </div>
                      <div className="hidden sm:block h-6 w-px bg-slate-200/70 dark:bg-white/10" />
                      <div>
                        <div className="font-bold text-brand-600 dark:text-brand-400 font-mono text-xs sm:text-base">
                          {third.completed_reads} <span className="sm:hidden text-[9px] font-semibold text-slate-400">reads</span>
                        </div>
                        <div className="hidden sm:block text-[10px] text-slate-400 font-semibold">Reads</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex h-5 sm:h-7 rounded-b-2xl bg-orange-400/25 dark:bg-orange-500/25 border border-t-0 border-orange-400/30 items-center justify-center font-bold font-mono text-orange-900 dark:text-orange-200 text-[11px] sm:text-xs">
                    #3
                  </div>
                </div>
              )}
                </div>
              </section>

              {/* Full Standings Cards */}
              <section className="space-y-3">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">All Rankings</h2>

                <div className="space-y-2.5">
                  {leaderboard.map((entry) => (
                    <div
                      key={entry.id}
                      className={`glass-card p-4 flex items-center justify-between gap-3 ${
                        entry.is_current_user
                          ? 'border-brand-500/60 ring-2 ring-brand-500/20'
                          : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 text-center font-bold font-mono text-sm text-slate-900 dark:text-white shrink-0">
                          {entry.rank === 1
                            ? '🥇'
                            : entry.rank === 2
                            ? '🥈'
                            : entry.rank === 3
                            ? '🥉'
                            : `#${entry.rank}`}
                        </div>
                        {renderAvatar(entry, 'w-10 h-10 text-lg')}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-slate-900 dark:text-white truncate">{entry.name}</span>
                            {entry.is_current_user && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-600 text-white">
                                You
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
                            {entry.completed_lessons}/{entry.total_lessons} mastered • {entry.notes_count} notes
                          </div>
                        </div>
                      </div>

                      <div className="px-3 py-1.5 rounded-xl bg-brand-500/15 text-brand-700 dark:text-brand-300 border border-brand-500/20 font-mono text-xs font-bold shrink-0">
                        {entry.overall_percentage}%
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Right Column: Progress & Typing Graphs */}
            <div className="lg:col-span-7 space-y-6">
              <ProgressHistoryChart categoryId={selectedCategoryId} />
              <TypingProgressChart categoryId={selectedCategoryId} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
