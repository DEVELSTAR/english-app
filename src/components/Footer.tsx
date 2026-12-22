import React from 'react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/70 dark:border-cyan-400/10 bg-white/30 dark:bg-[#04060e]/40 mt-12 pb-24 md:pb-6 pt-6 text-xs text-slate-500 dark:text-slate-400">
      <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-md bg-gradient-to-br from-cyan-400 to-brand-600 text-slate-950 font-display font-bold text-[9px] flex items-center justify-center">
            FE
          </span>
          <span className="font-display font-semibold text-slate-800 dark:text-slate-200 tracking-tight text-xs">
            FluentEdge
          </span>
          <span className="text-slate-300 dark:text-slate-700">//</span>
          <span className="font-mono text-[11px]">OS 2050</span>
        </div>
        <div className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
          SPACED REPETITION • NEURAL CO-PILOT • FLUENCY ENGINE
        </div>
      </div>
    </footer>
  );
}
