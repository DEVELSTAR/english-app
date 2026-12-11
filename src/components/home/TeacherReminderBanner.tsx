import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { TeacherCoachCheckIn } from '../../types/database';
import { ArrowRight, X, Sparkles, Flame, Trophy, Clock, MessageSquareQuote } from 'lucide-react';

export default function TeacherReminderBanner() {
  const [coach, setCoach] = useState<TeacherCoachCheckIn | null>(null);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .getTeacherCoach()
      .then((res) => {
        if (cancelled) return;
        const dismissedKey = `fluentedge_coach_dismissed_${res.today_ist}`;
        if (localStorage.getItem(dismissedKey) === '1') {
          setIsDismissed(true);
        }
        setCoach(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const handleDismiss = () => {
    if (coach?.today_ist) {
      localStorage.setItem(`fluentedge_coach_dismissed_${coach.today_ist}`, '1');
    }
    setIsDismissed(true);
  };

  if (!coach || isDismissed) return null;

  const toneStyles = {
    nudge: {
      wrapper: 'bg-[#FFF9ED] border-[#E5DDD0] border-l-4 border-l-amber-500',
      badge: 'bg-amber-100 text-amber-900 border-amber-200',
      badgeLabel: 'Classroom Check-In',
      avatarBg: 'bg-amber-500 text-white',
      ctaBg: 'bg-[#18181B] hover:bg-[#27272A] text-[#FAF7F2] border-b-[3px] border-black',
    },
    revision: {
      wrapper: 'bg-[#FFFDF9] border-[#E5DDD0] border-l-4 border-l-brand-600',
      badge: 'bg-brand-100 text-brand-900 border-brand-200',
      badgeLabel: 'Revision Reminder',
      avatarBg: 'bg-brand-600 text-white',
      ctaBg: 'bg-brand-600 hover:bg-brand-700 text-white border-b-[3px] border-brand-900',
    },
    praise: {
      wrapper: 'bg-[#F4FBF7] border-[#D1FAE5] border-l-4 border-l-brand-600',
      badge: 'bg-brand-100 text-brand-900 border-brand-200',
      badgeLabel: 'Teacher Feedback',
      avatarBg: 'bg-brand-600 text-white',
      ctaBg: 'bg-brand-600 hover:bg-brand-700 text-white border-b-[3px] border-brand-900',
    },
    welcome: {
      wrapper: 'bg-[#FFFDF9] border-[#E5DDD0] border-l-4 border-l-[#18181B]',
      badge: 'bg-[#F2ECE1] text-[#18181B] border-[#E5DDD0]',
      badgeLabel: 'Welcome to Class',
      avatarBg: 'bg-[#18181B] text-[#FAF7F2]',
      ctaBg: 'bg-[#18181B] hover:bg-[#27272A] text-[#FAF7F2] border-b-[3px] border-black',
    },
  }[coach.tone];

  return (
    <section
      className={`relative rounded-3xl border p-5 sm:p-6 shadow-xs transition-all ${toneStyles.wrapper}`}
    >
      <button
        type="button"
        onClick={handleDismiss}
        title="Dismiss for today"
        aria-label="Dismiss reminder"
        className="absolute top-3.5 right-3.5 p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-black/5 transition cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex flex-col sm:flex-row items-start gap-4 pr-6">
        {/* Teacher Avatar */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="relative">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-sm ${toneStyles.avatarBg}`}
            >
              👨‍🏫
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white" />
          </div>
        </div>

        {/* Message Content */}
        <div className="flex-1 min-w-0 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold text-slate-900">Akib Sir</span>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${toneStyles.badge}`}
            >
              <MessageSquareQuote className="w-3 h-3" />
              <span>{toneStyles.badgeLabel}</span>
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
            {coach.message}
          </p>

          <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>{coach.tip}</span>
          </p>

          {/* Mini Stats & CTA */}
          <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-slate-600">
              {coach.stats.rank && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/80 border border-slate-200/80">
                  <Trophy className="w-3 h-3 text-amber-500" />
                  <span>Rank #{coach.stats.rank}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/80 border border-slate-200/80">
                <Flame className="w-3 h-3 text-orange-500" />
                <span>{coach.stats.words_last_7_days.toLocaleString()} words (7d)</span>
              </span>
              {coach.stats.revisions_due > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-100/80 border border-amber-200 text-amber-800">
                  <Clock className="w-3 h-3 text-amber-600" />
                  <span>{coach.stats.revisions_due} due</span>
                </span>
              )}
            </div>

            <Link
              to={coach.cta.link}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold shadow-xs transition ${toneStyles.ctaBg}`}
            >
              <span>{coach.cta.label}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
