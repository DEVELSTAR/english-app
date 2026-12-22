import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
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
} from 'lucide-react';

export default function Navbar() {
  const { currentUser, isStudent, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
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
    <header className="sticky top-3 z-40 px-3 sm:px-6 lg:px-8 pointer-events-none">
      <div className="pointer-events-auto w-full holo-panel rounded-2xl px-4 sm:px-5">
        <div className="flex items-center justify-between h-14 sm:h-15 gap-4">
          {/* Holographic Brand Emblem */}
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 via-brand-500 to-indigo-600 text-slate-950 flex items-center justify-center font-display font-bold text-xs shadow-[0_0_20px_rgba(6,182,212,0.4)] group-hover:scale-105 transition-transform">
              FE
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-slate-900 dark:text-white tracking-tight text-base leading-none">
                  Fluent<span className="text-brand-600 dark:text-brand-400">Edge</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-brand-500/10 border border-brand-500/25 text-[9px] font-mono font-bold text-brand-700 dark:text-brand-300">
                  <span className="w-1 h-1 rounded-full bg-brand-400 animate-pulse" />
                  2050
                </span>
              </div>
              <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] leading-none mt-1">
                Fluency OS
              </span>
            </div>
          </Link>

          {/* Right HUD Telemetry Controls */}
          <div className="flex items-center gap-2">
            {/* Theme Orb (Desktop & Logged-out) */}
            <button
              type="button"
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className={`${
                currentUser ? 'hidden md:flex' : 'flex'
              } w-9 h-9 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-brand-500/10 border border-slate-200/80 dark:border-cyan-400/20 items-center justify-center transition cursor-pointer`}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-brand-600" />}
            </button>

            {isStudent && (
              <Link
                to="/leaderboard"
                title="View Class Leaderboard"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                  location.pathname === '/leaderboard'
                    ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.35)]'
                    : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25 hover:bg-amber-500/20'
                }`}
              >
                <Trophy
                  className={`w-3.5 h-3.5 ${
                    location.pathname === '/leaderboard' ? 'text-slate-950' : 'text-amber-500'
                  }`}
                />
                <span className="font-mono tabular-nums">{userRank ? `#${userRank}` : 'Rank'}</span>
              </Link>
            )}

            {isStudent && <NotificationBell />}

            {currentUser ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-brand-500/10 border border-slate-200/80 dark:border-cyan-400/20 transition cursor-pointer"
                >
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs ${iconMeta.color}`}>
                    {iconMeta.emoji}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white leading-tight max-w-[120px] truncate">
                      {currentUser.name}
                    </p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2.5 w-60 bg-[#ffffff] dark:bg-[#070b16] border border-slate-200 dark:border-cyan-400/25 shadow-2xl rounded-2xl py-1.5 z-50">
                    <div className="px-4 py-2.5 border-b border-slate-200/70 dark:border-cyan-400/15">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{currentUser.name}</p>
                      <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">{currentUser.email_address}</p>
                    </div>

                    {isStudent && (
                      <div className="py-1">
                        <Link
                          to="/lessons"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-300 transition"
                        >
                          <BookOpen className="w-4 h-4 text-brand-500" />
                          <span>Mission Log (Lessons)</span>
                        </Link>
                        <Link
                          to="/notes"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-300 transition"
                        >
                          <FileText className="w-4 h-4 text-mint-500" />
                          <span>Neural Notes</span>
                        </Link>
                        <Link
                          to="/leaderboard"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-300 transition"
                        >
                          <Trophy className="w-4 h-4 text-amber-500" />
                          <span>Class Leaderboard</span>
                        </Link>
                        <Link
                          to="/profile"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-300 transition"
                        >
                          <User className="w-4 h-4 text-indigo-400" />
                          <span>Profile &amp; Settings</span>
                        </Link>
                      </div>
                    )}

                    <div className="pt-1 mt-1 border-t border-slate-200/70 dark:border-cyan-400/15">
                      <button
                        type="button"
                        onClick={toggleTheme}
                        className="md:hidden w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-brand-500/10 transition cursor-pointer"
                      >
                        {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-brand-600" />}
                        <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-coral-600 dark:text-coral-400 hover:bg-coral-500/10 transition cursor-pointer"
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
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.05] hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-900 dark:text-white text-xs font-medium border border-slate-200/80 dark:border-white/10 transition"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </Link>
                <Link
                  to="/auth/sign-up"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-brand-500 text-slate-950 text-xs font-bold shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:opacity-95 transition"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Join Free</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
