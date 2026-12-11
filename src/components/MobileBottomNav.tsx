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
    <nav className="fixed bottom-3 inset-x-3 z-40 md:hidden bg-[#FFFDF9]/95 backdrop-blur-lg border border-[#E5DDD0] rounded-full px-2 py-1.5 shadow-[0_8px_28px_rgba(24,24,27,0.12)]">
      <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
        {tabs.map((tab) => {
          const active = tab.match(location.pathname);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={`flex flex-col items-center justify-center py-1.5 rounded-full transition ${
                active ? 'bg-[#18181B] text-[#FAF7F2]' : 'text-[#71717A] hover:text-[#18181B]'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'stroke-[2.4] text-brand-400' : 'stroke-[1.8]'}`} />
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
