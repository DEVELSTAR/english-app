import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PALETTES, useTheme } from '../context/ThemeContext';
import { getProfileIconMeta } from '../lib/profileIcons';
import { api } from '../services/api';
import NotificationBell from './notifications/NotificationBell';
import {
  FileText,
  User,
  LogOut,
  ChevronDown,
  LogIn,
  UserPlus,
  Trophy,
  Sun,
  Moon,
  BookOpen,
  Home,
  BarChart3,
} from 'lucide-react';

const studentNavItems = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/lessons', label: 'Lessons', icon: BookOpen },
  { to: '/notes', label: 'Notes', icon: FileText },
  { to: '/leaderboard', label: 'Track', icon: BarChart3 },
];

export default function Navbar() {
  const { currentUser, isStudent, logout } = useAuth();
  const { palette, setPalette } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [userRank, setUserRank] = useState<number | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isStudent) {
      setUserRank(null);
      return;
    }
    api.getLeaderboard()
      .then((res) => setUserRank(res.current_user_rank))
      .catch(() => {});
  }, [isStudent, location.pathname]);

  useEffect(() => {
    setDropdownOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [dropdownOpen]);

  const handleLogout = () => {
    logout();
    navigate('/auth/sign-in');
    setDropdownOpen(false);
  };

  const iconMeta = getProfileIconMeta(currentUser?.profile_icon);

  return (
    <header
      className="sticky top-0 z-30 backdrop-blur-md border-b transition-colors duration-300"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
        borderColor: 'var(--border-soft)',
      }}
    >
      <div className="w-full px-4 sm:px-8 lg:px-10 h-16 flex items-center justify-between gap-4">
        {/* Brand + Segmented Nav Tabs (matching Sankalp Layout) */}
        <div className="flex items-center gap-6 lg:gap-8">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: 'var(--accent-fg)' }}
              />
            </div>
            <span className="font-display font-bold tracking-tight text-lg" style={{ color: 'var(--text-main)' }}>
              FluentEdge
            </span>
          </Link>

          {isStudent && (
            <nav
              className="hidden md:flex items-center gap-1 p-1 rounded-2xl border"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-soft)',
              }}
            >
              {studentNavItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-4 py-1.5 rounded-xl text-sm font-medium transition-all ${
                      isActive ? 'shadow-sm font-semibold' : 'opacity-70 hover:opacity-100'
                    }`
                  }
                  style={({ isActive }) =>
                    isActive
                      ? {
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--text-main)',
                        }
                      : { color: 'var(--text-main)' }
                  }
                >
                  <Icon className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {isStudent && (
            <Link
              to="/leaderboard"
              title="Class Leaderboard"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition"
              style={
                location.pathname === '/leaderboard'
                  ? {
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-fg)',
                      borderColor: 'var(--accent)',
                    }
                  : {
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent)',
                      borderColor: 'var(--border-soft)',
                    }
              }
            >
              <Trophy className="w-3.5 h-3.5" />
              <span className="font-mono tabular-nums">{userRank ? `#${userRank}` : 'Rank'}</span>
            </Link>
          )}

          {isStudent && <NotificationBell />}

          {/* Light (Warm Paper) / Dark (Dusk Calm) Mode Toggle */}
          <div
            className="flex items-center gap-1 p-1 rounded-2xl border"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-soft)',
            }}
          >
            {PALETTES.map((p) => {
              const active = palette === p.id;
              const ModeIcon = p.isDark ? Moon : Sun;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPalette(p.id)}
                  title={`${p.modeLabel} mode (${p.label})`}
                  aria-label={`${p.modeLabel} mode`}
                  className={`flex items-center justify-center p-1.5 sm:p-2 rounded-xl transition-all cursor-pointer ${
                    active ? 'shadow-sm' : 'opacity-70 hover:opacity-100'
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--text-main)',
                          boxShadow: '0 0 0 1px var(--accent)',
                        }
                      : { color: 'var(--text-main)' }
                  }
                >
                  <ModeIcon className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                </button>
              );
            })}
          </div>

          {currentUser ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl border transition cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-soft)',
                }}
              >
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs ${iconMeta.color}`}>
                  {iconMeta.emoji}
                </div>
                <div className="hidden sm:block text-left">
                  <p
                    className="text-xs font-semibold leading-tight max-w-[120px] truncate"
                    style={{ color: 'var(--text-main)' }}
                  >
                    {currentUser.name}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 muted-text" />
              </button>

              {dropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-60 rounded-2xl border shadow-xl py-1.5 z-50"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-soft)',
                  }}
                >
                  <div className="px-4 py-2.5 border-b" style={{ borderColor: 'var(--border-soft)' }}>
                    <p className="text-xs font-bold truncate" style={{ color: 'var(--text-main)' }}>
                      {currentUser.name}
                    </p>
                    <p className="text-[11px] font-mono muted-text truncate">{currentUser.email_address}</p>
                  </div>

                  {isStudent && (
                    <div className="py-1">
                      <Link
                        to="/lessons"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium hover:opacity-80 transition"
                        style={{ color: 'var(--text-main)' }}
                      >
                        <BookOpen className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                        <span>All Lessons</span>
                      </Link>
                      <Link
                        to="/notes"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium hover:opacity-80 transition"
                        style={{ color: 'var(--text-main)' }}
                      >
                        <FileText className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                        <span>My Notes</span>
                      </Link>
                      <Link
                        to="/leaderboard"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium hover:opacity-80 transition"
                        style={{ color: 'var(--text-main)' }}
                      >
                        <Trophy className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                        <span>Progress &amp; Leaderboard</span>
                      </Link>
                      <Link
                        to="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium hover:opacity-80 transition"
                        style={{ color: 'var(--text-main)' }}
                      >
                        <User className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                        <span>Profile &amp; Settings</span>
                      </Link>
                    </div>
                  )}

                  <div className="pt-1 mt-1 border-t" style={{ borderColor: 'var(--border-soft)' }}>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/auth/sign-in"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-soft)',
                  color: 'var(--text-main)',
                }}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </Link>
              <Link
                to="/auth/sign-up"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs accent-btn"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Join Free</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
