import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, BookOpen, FileText, Trophy, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function FloatingDock() {
  const { currentUser, isAdmin } = useAuth();
  const location = useLocation();

  // Hide dock on auth pages or admin pages
  if (isAdmin || location.pathname.startsWith('/auth')) {
    return null;
  }

  const tabs = [
    {
      name: 'Home',
      path: '/',
      icon: Home,
      activeColor: 'bg-brand-600 text-white',
      match: (p: string) => p === '/',
    },
    {
      name: 'Lessons',
      path: '/lessons',
      icon: BookOpen,
      activeColor: 'bg-mint-500 text-slate-900',
      match: (p: string) => p.startsWith('/lessons') || p.startsWith('/topics'),
    },
    ...(currentUser
      ? [
          {
            name: 'Notes',
            path: '/notes',
            icon: FileText,
            activeColor: 'bg-sky-400 text-slate-900',
            match: (p: string) => p === '/notes',
          },
          {
            name: 'Rank',
            path: '/leaderboard',
            icon: Trophy,
            activeColor: 'bg-accent-400 text-slate-900',
            match: (p: string) => p === '/leaderboard',
          },
          {
            name: 'Profile',
            path: '/profile',
            icon: User,
            activeColor: 'bg-violet-500 text-white',
            match: (p: string) => p === '/profile',
          },
        ]
      : []),
  ];

  return (
    <div className="fixed bottom-4 inset-x-0 z-40 flex md:hidden justify-center px-4 pointer-events-none">
      <nav
        aria-label="Primary Navigation Dock"
        className="pointer-events-auto w-full max-w-md flex items-center justify-between gap-1.5 bg-white/95 backdrop-blur-lg border-2 border-slate-900 rounded-2xl p-2 shadow-[0_6px_0_0_#0F172A]"
      >
        {tabs.map((tab) => {
          const active = tab.match(location.pathname);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={`group flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-extrabold transition-all ${
                active
                  ? `${tab.activeColor} border-2 border-slate-900 shadow-[0_2px_0_0_#0F172A] -translate-y-0.5`
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border-2 border-transparent'
              }`}
            >
              <Icon className={`w-5 h-5 shrink-0 ${active ? 'stroke-[2.5]' : 'stroke-[2]'}`} />
              <span className={`${active ? 'inline' : 'hidden sm:inline'}`}>{tab.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
