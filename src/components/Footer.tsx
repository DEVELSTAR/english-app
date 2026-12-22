import React from 'react';

export default function Footer() {
  return (
    <footer className="border-t border-zinc-200/80 dark:border-white/[0.06] bg-white/40 dark:bg-[#09090b]/40 mt-12 pb-24 md:pb-6 pt-6 text-xs text-zinc-500 dark:text-zinc-400">
      <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-md bg-gradient-to-br from-brand-600 to-mint-500 text-white font-display font-bold text-[9px] flex items-center justify-center">
            FE
          </span>
          <span className="font-display font-semibold text-zinc-800 dark:text-zinc-200 tracking-tight text-xs">
            FluentEdge
          </span>
          <span className="text-zinc-300 dark:text-zinc-700">•</span>
          <span>AkibWorks</span>
        </div>
        <div className="text-[11px] text-zinc-400 dark:text-zinc-500">
          Spaced Repetition • AI Study Assistant • Daily Practice
        </div>
      </div>
    </footer>
  );
}
