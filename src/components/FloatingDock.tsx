import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, BookOpen, FileText, BarChart3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function FloatingDock() {
  const { currentUser, isAdmin } = useAuth();
  const location = useLocation();

  if (!currentUser || isAdmin || location.pathname.startsWith('/auth')) {
    return null;
  }

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/lessons', label: 'Lessons', icon: BookOpen },
    { to: '/notes', label: 'Notes', icon: FileText },
    { to: '/leaderboard', label: 'Track', icon: BarChart3 },
  ];

  return (
    <nav
      aria-label="Mobile Navigation Dock"
      className="md:hidden fixed bottom-3 inset-x-4 z-30 backdrop-blur-xl border rounded-2xl shadow-xl px-2 py-1.5"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-soft)',
      }}
    >
      <div className="grid grid-cols-4 gap-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-xs font-semibold transition-colors"
            style={({ isActive }) =>
              isActive
                ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }
                : { color: 'var(--text-muted)' }
            }
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
