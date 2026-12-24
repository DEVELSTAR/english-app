import React from 'react';

export default function Footer() {
  return (
    <footer
      className="border-t mt-8 pb-20 md:pb-4 pt-5 text-xs muted-text"
      style={{
        borderColor: 'var(--border-soft)',
        backgroundColor: 'color-mix(in srgb, var(--bg-surface) 45%, transparent)',
      }}
    >
      <div className="w-full px-4 sm:px-8 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: 'var(--accent)' }}
          />
          <span className="font-display font-semibold text-xs" style={{ color: 'var(--text-main)' }}>
            FluentEdge
          </span>
        </div>
        <div className="text-[11px] font-mono muted-text">
          Spaced Repetition • Spoken English Studio
        </div>
      </div>
    </footer>
  );
}
