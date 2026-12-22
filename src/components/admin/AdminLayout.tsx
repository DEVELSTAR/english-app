import React from 'react';
import { Outlet, Link, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  LayoutDashboard,
  BookPlus,
  Users,
  ShieldCheck,
  History,
  FolderTree,
  LogOut,
  Loader2,
  TrendingUp,
  Sun,
  Moon,
} from 'lucide-react';

export default function AdminLayout() {
  const { currentUser, isAdmin, isSuperAdmin, isLoading, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();

  // If session is verifying, show admin loading spinner
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-3 text-slate-400">
        <div className="w-10 h-10 rounded-2xl bg-brand-500 text-white flex items-center justify-center font-bold text-sm shadow-md animate-pulse">
          FE
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
          <Loader2 className="w-4 h-4 animate-spin text-brand-500" />
          <span>Verifying administrator session...</span>
        </div>
      </div>
    );
  }

  // Route protection: if not logged in, go to sign in with return url
  if (!currentUser) {
    return <Navigate to="/auth/sign-in?redirectTo=/admin" replace />;
  }

  // If logged in as student: strictly cannot view admin panel -> redirect to student home
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'New Lesson', path: '/admin/lessons/new', icon: BookPlus },
    { name: 'Categories', path: '/admin/categories', icon: FolderTree },
    { name: 'Students', path: '/admin/students', icon: Users },
    { name: 'Student Progress', path: '/admin/progress', icon: TrendingUp },
    ...(isSuperAdmin ? [{ name: 'Admin Staff', path: '/admin/admins', icon: ShieldCheck }] : []),
    { name: 'Audit Logs', path: '/admin/history', icon: History },
  ];

  const isActive = (path: string) => {
    if (path === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 glass-panel text-slate-700 dark:text-slate-200 flex flex-col justify-between shrink-0 md:sticky md:top-0 md:h-screen z-30 border-b md:border-b-0 md:border-r border-slate-200/80 dark:border-white/10">
        <div className="flex flex-col flex-1 min-h-0">
          {/* Header */}
          <div className="p-5 border-b border-slate-200/70 dark:border-white/10 bg-gradient-to-r from-brand-600/10 to-mint-500/10 flex items-center justify-between shrink-0">
            <Link to="/admin" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-600 to-mint-500 text-white flex items-center justify-center font-display font-bold text-sm shadow-md shadow-brand-600/25">
                FE
              </div>
              <div>
                <span className="font-display font-bold text-slate-900 dark:text-white text-sm block">Admin Studio</span>
                <span className="text-[10px] text-brand-600 dark:text-brand-400 font-mono font-semibold">
                  {isSuperAdmin ? 'Super Admin' : 'Staff Admin'}
                </span>
              </div>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="p-3.5 space-y-1 overflow-y-auto flex-1">
            {navItems.map((item) => {
              const active = isActive(item.path);
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                    active
                      ? 'bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-md shadow-brand-600/20'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-mint-300' : ''}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer controls */}
        <div className="p-3.5 border-t border-slate-200/70 dark:border-white/10 shrink-0 space-y-1.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100/70 dark:hover:bg-white/5 transition cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-brand-600" />}
            <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-coral-600 dark:text-coral-400 hover:bg-coral-500/10 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 md:p-10 w-full min-w-0">
        <Outlet />
      </main>
    </div>
  );
}
