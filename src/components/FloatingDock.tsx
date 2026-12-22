import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, BookOpen, FileText, Trophy, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function FloatingDock() {
  const { currentUser, isAdmin } = useAuth();
  const location = useLocation();

  if (!currentUser || isAdmin || location.pathname.startsWith('/auth')) {
    return null;
  }

  const tabs = [
    { name: 'Home', path: '/', icon: Home, match: (p: string) => p === '/' },
    {
      name: 'Lessons',
      path: '/lessons',
      icon: BookOpen,
      match: (p: string) => p.startsWith('/lessons') || p.startsWith('/topics'),
    },
    { name: 'Notes', path: '/notes', icon: FileText, match: (p: string) => p === '/notes' },
    { name: 'Rank', path: '/leaderboard', icon: Trophy, match: (p: string) => p === '/leaderboard' },
    { name: 'Profile', path: '/profile', icon: User, match: (p: string) => p === '/profile' },
  ];

  return (
    <div className="fixed bottom-4 inset-x-0 z-40 flex md:hidden justify-center px-4 pointer-events-none">
      <nav
        aria-label="Mobile Navigation Dock"
        className="pointer-events-auto w-full max-w-md flex items-center justify-between gap-1 bg-white/90 dark:bg-[#111114]/90 backdrop-blur-xl border border-zinc-200/80 dark:border-white/10 shadow-2xl rounded-2xl p-1.5"
      >
        {tabs.map((tab) => {
          const active = tab.match(location.pathname);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                active
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className={active ? 'inline' : 'hidden'}>{tab.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
