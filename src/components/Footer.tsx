import React from 'react';

export default function Footer() {
  return (
    <footer className="border-t-2 border-slate-200 bg-white/70 mt-16 pb-24 pt-7 text-xs text-slate-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-brand-600 border-2 border-slate-900 text-white font-display font-black text-[11px] flex items-center justify-center shadow-[0_2px_0_0_#0F172A]">
            FE
          </span>
          <span className="font-display font-extrabold text-slate-900 tracking-tight text-sm">FluentEdge</span>
          <span className="text-slate-300">•</span>
          <span className="font-bold text-slate-500">AkibWorks Fluency Studio</span>
        </div>
        <div className="text-[11px] font-semibold text-slate-400">
          Spaced Repetition • AI Tutor • Daily Practice
        </div>
      </div>
    </footer>
  );
}
