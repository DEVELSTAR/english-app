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
      <aside
        className="w-full md:w-64 flex flex-col justify-between shrink-0 md:sticky md:top-0 md:h-screen z-30 border-b md:border-b-0 md:border-r"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-soft)' }}
      >
        <div className="flex flex-col flex-1 min-h-0">
          {/* Header */}
          <div
            className="p-5 border-b flex items-center justify-between shrink-0"
            style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)' }}
          >
            <Link to="/admin" className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--accent-fg)' }} />
              </div>
              <div>
                <span className="font-display font-bold text-sm block">Admin Studio</span>
                <span className="text-[10px] font-mono font-semibold" style={{ color: 'var(--accent)' }}>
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
                    active ? 'shadow-sm' : 'opacity-75 hover:opacity-100'
                  }`}
                  style={
                    active
                      ? { backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }
                      : { color: 'var(--text-main)' }
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer controls */}
        <div className="p-3.5 border-t shrink-0 space-y-1.5" style={{ borderColor: 'var(--border-soft)' }}>
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold hover:opacity-80 transition cursor-pointer"
            style={{ color: 'var(--text-main)' }}
          >
            {isDark ? <Sun className="w-4 h-4" style={{ color: 'var(--accent)' }} /> : <Moon className="w-4 h-4" style={{ color: 'var(--accent)' }} />}
            <span>{isDark ? 'Warm Paper (Light)' : 'Dusk Calm (Dark)'}</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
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
