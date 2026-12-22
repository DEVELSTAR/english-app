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
      <div className="pointer-events-auto w-full glass-panel rounded-2xl px-4 sm:px-5">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-600 to-mint-500 text-white flex items-center justify-center font-display font-bold text-sm shadow-md shadow-brand-600/25 group-hover:scale-105 transition-transform">
              FE
            </div>
            <div className="flex flex-col">
              <span className="font-display font-bold text-slate-900 dark:text-white tracking-tight text-base sm:text-lg leading-none">
                Fluent<span className="text-brand-600 dark:text-brand-400">Edge</span>
              </span>
              <span className="text-[9px] sm:text-[10px] font-semibold text-slate-400 uppercase tracking-widest leading-none mt-1">
                Fluency Studio
              </span>
            </div>
          </Link>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Desktop Quick Theme Toggle (and when logged out) */}
            <button
              type="button"
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className={`${
                currentUser ? 'hidden md:flex' : 'flex'
              } w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-100/80 dark:bg-white/5 hover:bg-slate-200/70 dark:hover:bg-white/10 border border-slate-200/80 dark:border-white/10 items-center justify-center transition cursor-pointer`}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-brand-600" />}
            </button>

            {isStudent && (
              <Link
                to="/leaderboard"
                title="View Class Leaderboard"
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-bold border transition ${
                  location.pathname === '/leaderboard'
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm shadow-amber-500/20'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25 hover:bg-amber-500/25'
                }`}
              >
                <Trophy
                  className={`w-3.5 h-3.5 ${
                    location.pathname === '/leaderboard' ? 'text-slate-950' : 'text-amber-500'
                  }`}
                />
                <span className="font-mono">{userRank ? `#${userRank}` : 'Rank'}</span>
              </Link>
            )}

            {isStudent && <NotificationBell />}

            {currentUser ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl bg-slate-100/80 dark:bg-white/5 hover:bg-slate-200/70 dark:hover:bg-white/10 border border-slate-200/80 dark:border-white/10 transition cursor-pointer"
                >
                  <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-xs sm:text-sm ${iconMeta.color}`}>
                    {iconMeta.emoji}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-bold text-slate-900 dark:text-white leading-tight max-w-[120px] truncate">
                      {currentUser.name}
                    </p>
                    <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 leading-none">
                      {currentUser.role === 2 ? 'Super Admin' : currentUser.role === 1 ? 'Admin' : 'Student'}
                    </p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-300" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2.5 w-60 bg-[#ffffff] dark:bg-[#0f172a] border border-slate-200 dark:border-white/15 shadow-2xl rounded-2xl py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-slate-200/70 dark:border-white/10">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{currentUser.name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{currentUser.email_address}</p>
                    </div>

                    {isStudent && (
                      <div className="py-1">
                        <Link
                          to="/lessons"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-400 transition"
                        >
                          <BookOpen className="w-4 h-4 text-brand-500" />
                          <span>All Lessons</span>
                        </Link>
                        <Link
                          to="/notes"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-400 transition"
                        >
                          <FileText className="w-4 h-4 text-mint-500" />
                          <span>My Notes</span>
                        </Link>
                        <Link
                          to="/leaderboard"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-400 transition"
                        >
                          <Trophy className="w-4 h-4 text-amber-500" />
                          <span>Class Leaderboard</span>
                        </Link>
                        <Link
                          to="/profile"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-400 transition"
                        >
                          <User className="w-4 h-4 text-violet-500" />
                          <span>Profile &amp; Settings</span>
                        </Link>
                      </div>
                    )}

                    <div className="pt-1 mt-1 border-t border-slate-200/70 dark:border-white/10">
                      <button
                        type="button"
                        onClick={toggleTheme}
                        className="md:hidden w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-brand-500/10 transition cursor-pointer"
                      >
                        {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-brand-600" />}
                        <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-coral-500 hover:bg-coral-500/10 transition cursor-pointer"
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
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100/80 dark:bg-white/5 hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-800 dark:text-white text-xs font-semibold border border-slate-200/80 dark:border-white/10 transition"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </Link>
                <Link
                  to="/auth/sign-up"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 text-white text-xs font-semibold shadow-md shadow-brand-600/20 hover:opacity-95 transition"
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
