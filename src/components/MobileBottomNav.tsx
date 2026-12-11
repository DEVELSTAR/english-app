import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, BookOpen, FileText, Trophy } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function MobileBottomNav() {
  const { isStudent } = useAuth();
  const location = useLocation();

  if (!isStudent) return null;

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
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-white/95 backdrop-blur-lg border-t border-slate-200/80 px-2 py-1.5 shadow-[0_-4px_20px_rgba(15,23,42,0.06)]">
      <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
        {tabs.map((tab) => {
          const active = tab.match(location.pathname);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition ${
                active ? 'text-brand-600 bg-brand-50/80' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
              <span className={`text-[10px] mt-0.5 ${active ? 'font-extrabold' : 'font-semibold'}`}>
                {tab.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
