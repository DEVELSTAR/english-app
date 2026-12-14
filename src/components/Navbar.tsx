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
  Sparkles,
  LogIn,
  UserPlus,
  Trophy,
  Shield,
  Sun,
  Moon,
} from 'lucide-react';

export default function Navbar() {
  const { currentUser, isStudent, isAdmin, logout } = useAuth();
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

  const formatPosition = (rank: number | null) => {
    if (!rank) return 'Rank';
    const mod100 = rank % 100;
    if (mod100 >= 11 && mod100 <= 13) return `#${rank}`;
    return `#${rank}`;
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setDropdownOpen(false);
  };

  const iconMeta = getProfileIconMeta(currentUser?.profile_icon);

  return (
    <header className="sticky top-3 z-40 px-3 sm:px-6 lg:px-8 pointer-events-none">
      <div className="pointer-events-auto w-full bg-white/95 backdrop-blur-md border-2 border-slate-900 rounded-2xl shadow-[0_4px_0_0_#0F172A] px-3.5 sm:px-5">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-brand-600 border-2 border-slate-900 text-white flex items-center justify-center font-display font-black text-base sm:text-lg shadow-[0_2px_0_0_#0F172A] group-hover:-translate-y-0.5 group-hover:bg-brand-500 transition-all">
              FE
            </div>
            <div className="flex flex-col">
              <span className="font-display font-extrabold text-slate-900 tracking-tight text-base sm:text-lg leading-tight">
                Fluent<span className="text-brand-600">Edge</span>
              </span>
              <span className="text-[9px] sm:text-[10px] font-extrabold text-slate-500 uppercase tracking-widest leading-none">
                Fluency Studio
              </span>
            </div>
          </Link>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="hidden md:flex w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 items-center justify-center border-2 border-slate-900 shadow-[0_2px_0_0_#0F172A] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            {isStudent && (
              <Link
                to="/leaderboard"
                title="View Class Leaderboard"
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 border-slate-900 transition-all ${
                  location.pathname === '/leaderboard'
                    ? 'bg-accent-400 text-slate-900 shadow-[0_2px_0_0_#0F172A]'
                    : 'bg-accent-100 text-slate-900 hover:bg-accent-200 shadow-[0_2px_0_0_#0F172A] active:translate-y-[1px] active:shadow-none'
                }`}
              >
                <Trophy className="w-3.5 h-3.5 text-amber-700" />
                <span className="font-mono">{formatPosition(userRank)}</span>
              </Link>
            )}

            {isStudent && <NotificationBell />}

            {currentUser ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200/80 border-2 border-slate-900 shadow-[0_2px_0_0_#0F172A] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer"
                >
                  <div
                    className={`w-7 h-7 rounded-lg border border-slate-900/20 flex items-center justify-center text-xs font-bold ${iconMeta.color}`}
                  >
                    {iconMeta.emoji}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-extrabold text-slate-900 leading-tight max-w-[110px] truncate">
                      {currentUser.name}
                    </p>
                    <p className="text-[10px] font-bold text-slate-500 leading-none">
                      {currentUser.role === 2 ? 'Super Admin' : currentUser.role === 1 ? 'Admin' : 'Student'}
                    </p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-600" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2.5 w-60 bg-white rounded-2xl border-2 border-slate-900 shadow-[0_6px_0_0_#0F172A] py-2 z-50">
                    <div className="px-4 py-2.5 border-b-2 border-slate-100">
                      <p className="text-xs font-extrabold text-slate-900 truncate">{currentUser.name}</p>
                      <p className="text-[11px] font-medium text-slate-500 truncate">{currentUser.email_address}</p>
                    </div>

                    {isStudent && (
                      <div className="py-1">
                        <Link
                          to="/profile"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition"
                        >
                          <User className="w-4 h-4 text-brand-600" />
                          <span>Profile &amp; Settings</span>
                        </Link>
                        <Link
                          to="/notes"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition"
                        >
                          <FileText className="w-4 h-4 text-sky-600" />
                          <span>My Notes</span>
                        </Link>
                        <Link
                          to="/leaderboard"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition"
                        >
                          <Trophy className="w-4 h-4 text-amber-500" />
                          <span>Class Leaderboard</span>
                        </Link>
                      </div>
                    )}

                    {isAdmin && (
                      <div className="py-1">
                        <Link
                          to="/admin"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-brand-700 hover:bg-brand-50 transition"
                        >
                          <Shield className="w-4 h-4" />
                          <span>Admin Studio</span>
                        </Link>
                      </div>
                    )}

                    <div className="pt-1 mt-1 border-t-2 border-slate-100">
                      <button
                        type="button"
                        onClick={toggleTheme}
                        className="md:hidden w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition cursor-pointer"
                      >
                        {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
                        <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-extrabold text-coral-600 hover:bg-coral-50 transition cursor-pointer"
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
                  className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-900 text-xs font-extrabold border-2 border-slate-900 shadow-[0_2px_0_0_#0F172A] active:translate-y-[1px] active:shadow-none transition-all"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </Link>
                <Link
                  to="/auth/sign-up"
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-extrabold border-2 border-slate-900 shadow-[0_2px_0_0_#0F172A] active:translate-y-[1px] active:shadow-none transition-all"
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
