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
    <header className="sticky top-0 z-40 w-full border-b border-zinc-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-[#09090b]/80 backdrop-blur-xl">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-15 gap-4">
          {/* Left: Brand */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-600 to-mint-500 text-white flex items-center justify-center font-display font-bold text-xs shadow-sm shadow-brand-600/20 group-hover:scale-105 transition-transform">
              FE
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display font-bold text-zinc-900 dark:text-white tracking-tight text-base">
                FluentEdge
              </span>
              <span className="hidden sm:inline-block text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
                Studio
              </span>
            </div>
          </Link>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {/* Desktop Quick Theme Toggle (and when logged out) */}
            <button
              type="button"
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className={`${
                currentUser ? 'hidden md:flex' : 'flex'
              } w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-zinc-100/80 dark:bg-white/[0.05] hover:bg-zinc-200/70 dark:hover:bg-white/10 border border-zinc-200/80 dark:border-white/[0.08] items-center justify-center transition cursor-pointer`}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-zinc-700" />}
            </button>

            {isStudent && (
              <Link
                to="/leaderboard"
                title="View Class Leaderboard"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
                  location.pathname === '/leaderboard'
                    ? 'bg-amber-400 text-zinc-950 border-amber-400'
                    : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20 hover:bg-amber-500/20'
                }`}
              >
                <Trophy
                  className={`w-3.5 h-3.5 ${
                    location.pathname === '/leaderboard' ? 'text-zinc-950' : 'text-amber-500'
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
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg bg-zinc-100/80 dark:bg-white/[0.05] hover:bg-zinc-200/70 dark:hover:bg-white/10 border border-zinc-200/80 dark:border-white/[0.08] transition cursor-pointer"
                >
                  <div className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md flex items-center justify-center text-xs ${iconMeta.color}`}>
                    {iconMeta.emoji}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-semibold text-zinc-900 dark:text-white leading-tight max-w-[120px] truncate">
                      {currentUser.name}
                    </p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-[#ffffff] dark:bg-[#111114] border border-zinc-200 dark:border-white/10 shadow-2xl rounded-xl py-1.5 z-50">
                    <div className="px-3.5 py-2 border-b border-zinc-200/70 dark:border-white/[0.08]">
                      <p className="text-xs font-semibold text-zinc-900 dark:text-white truncate">{currentUser.name}</p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">{currentUser.email_address}</p>
                    </div>

                    {isStudent && (
                      <div className="py-1">
                        <Link
                          to="/profile"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition"
                        >
                          <User className="w-4 h-4 text-brand-500" />
                          <span>Profile &amp; Settings</span>
                        </Link>
                        <Link
                          to="/notes"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition"
                        >
                          <FileText className="w-4 h-4 text-mint-500" />
                          <span>My Notes</span>
                        </Link>
                        <Link
                          to="/leaderboard"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition"
                        >
                          <Trophy className="w-4 h-4 text-amber-500" />
                          <span>Class Leaderboard</span>
                        </Link>
                      </div>
                    )}

                    <div className="pt-1 mt-1 border-t border-zinc-200/70 dark:border-white/[0.08]">
                      <button
                        type="button"
                        onClick={toggleTheme}
                        className="md:hidden w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition cursor-pointer"
                      >
                        {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-brand-600" />}
                        <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-coral-600 dark:text-coral-400 hover:bg-coral-500/10 transition cursor-pointer"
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
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-white/[0.06] hover:bg-zinc-200/80 dark:hover:bg-white/10 text-zinc-900 dark:text-white text-xs font-medium border border-zinc-200/80 dark:border-white/[0.08] transition"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </Link>
                <Link
                  to="/auth/sign-up"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-sm shadow-brand-600/20 transition"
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
