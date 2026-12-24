import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import PrivateTutorCard from './PrivateTutorCard';
import { Sparkles, X } from 'lucide-react';

export default function FloatingAiOrb() {
  const { currentUser, isStudent, isAdmin } = useAuth();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  // Keyboard shortcut: Ctrl+J / Cmd+J to toggle AI Study Assistant anywhere
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  // Only show for authenticated students on non-admin/non-auth routes
  if (!currentUser || !isStudent || isAdmin || location.pathname.startsWith('/auth')) {
    return null;
  }

  return (
    <>
      {/* Expandable Floating AI Drawer */}
      {isOpen && (
        <div className="fixed bottom-24 md:bottom-22 right-3 sm:right-6 z-50 w-[calc(100vw-1.5rem)] sm:w-[440px] max-w-[440px] shadow-2xl rounded-2xl animate-in fade-in slide-in-from-bottom-4 duration-200">
          <PrivateTutorCard onClose={() => setIsOpen(false)} />
        </div>
      )}

      {/* Calm Floating AI Assistant Trigger Pill */}
      <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-40">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? 'Close AI Assistant' : 'Open AI Assistant'}
          title="AI Study Assistant (⌘J)"
          className="group flex items-center gap-2.5 pl-2.5 pr-4 py-2 rounded-2xl border shadow-lg hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-soft)',
            color: 'var(--text-main)',
          }}
        >
          <span
            className="flex items-center justify-center w-8 h-8 rounded-xl"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
          >
            {isOpen ? (
              <X className="w-4 h-4 stroke-[2.5]" />
            ) : (
              <Sparkles className="w-4 h-4 stroke-[2.2]" />
            )}
          </span>

          <div className="text-left leading-tight">
            <span className="block font-display text-xs font-bold tracking-tight">
              {isOpen ? 'Minimize' : 'Ask Akib Sir'}
            </span>
            <span className="block font-mono text-[10px] muted-text">
              {isOpen ? 'ESC / ⌘J' : 'AI Tutor • ⌘J'}
            </span>
          </div>
        </button>
      </div>
    </>
  );
}
