import React from 'react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/70 dark:border-white/10 bg-white/40 dark:bg-slate-950/30 backdrop-blur-md mt-12 pb-24 md:pb-6 pt-6 text-xs text-slate-500 dark:text-slate-400">
      <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-6 h-6 rounded-lg bg-gradient-to-br from-brand-600 to-mint-500 text-white font-display font-bold text-[10px] flex items-center justify-center shadow-sm">
            FE
          </span>
          <span className="font-display font-bold text-slate-800 dark:text-slate-200 tracking-tight text-sm">
            FluentEdge
          </span>
          <span className="text-slate-300 dark:text-slate-600">•</span>
          <span className="font-medium">AkibWorks Fluency Studio</span>
        </div>
        <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
          Spaced Repetition • AI Study Assistant • Daily Practice
        </div>
      </div>
    </footer>
  );
}
