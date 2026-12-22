import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import PrivateTutorCard from './PrivateTutorCard';
import { Sparkles, X } from 'lucide-react';

export default function FloatingAiOrb() {
  const { currentUser, isStudent, isAdmin } = useAuth();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  // Keyboard shortcut: Ctrl+J / Cmd+J to toggle AI Co-Pilot anywhere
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
      {/* Expandable Floating AI Glass Overlay Drawer */}
      {isOpen && (
        <div className="fixed bottom-24 md:bottom-24 right-3 sm:right-6 z-50 w-[calc(100vw-1.5rem)] sm:w-[440px] max-w-[440px] shadow-[0_24px_80px_rgba(6,182,212,0.28)] rounded-2xl animate-in fade-in slide-in-from-bottom-4 duration-200">
          <PrivateTutorCard onClose={() => setIsOpen(false)} />
        </div>
      )}

      {/* Floating Bioluminescent AI Co-Pilot Orb */}
      <div className="fixed bottom-24 md:bottom-6 right-4 sm:right-6 z-40">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? 'Close AI Co-Pilot' : 'Open AI Co-Pilot'}
          title="AI Study Assistant (⌘J)"
          className="group relative flex items-center gap-2.5 pl-2.5 pr-4 py-2.5 rounded-full bg-[#050814]/95 dark:bg-[#090e1f]/95 backdrop-blur-2xl border border-cyan-400/40 text-white shadow-[0_0_32px_rgba(6,182,212,0.4)] hover:shadow-[0_0_44px_rgba(34,211,238,0.6)] hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer"
        >
          {/* Rotating Orbital Halo */}
          <span className="relative flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-cyan-400 via-brand-500 to-indigo-600 text-slate-950 shadow-inner">
            <span className="absolute -inset-1 rounded-full border border-cyan-400/50 border-dashed animate-orbit-slow pointer-events-none" />
            {isOpen ? (
              <X className="w-4 h-4 text-slate-950 stroke-[2.5]" />
            ) : (
              <Sparkles className="w-4 h-4 text-slate-950 stroke-[2.5]" />
            )}
          </span>

          <div className="text-left leading-tight">
            <span className="block font-display text-xs font-bold tracking-tight text-white">
              {isOpen ? 'Minimize' : 'Ask Akib Sir'}
            </span>
            <span className="block font-mono text-[9px] text-cyan-300/80 uppercase tracking-widest">
              {isOpen ? 'ESC / ⌘J' : 'AI Co-Pilot • ⌘J'}
            </span>
          </div>
        </button>
      </div>
    </>
  );
}
