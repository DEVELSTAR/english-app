import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, Sparkles } from 'lucide-react';

export default function SignInPage() {
  const { currentUser, isAdmin, login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirectTo') || '/';

  // If already logged in, redirect away from sign-in
  if (currentUser) {
    return <Navigate to={isAdmin ? '/admin' : '/'} replace />;
  }

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const res = await login(email, password);
    if (res.success && res.user) {
      // If admin, redirect directly to /admin
      if (res.user.role >= 1) {
        navigate('/admin');
      } else {
        navigate(redirectTo === '/admin' ? '/' : redirectTo);
      }
    } else {
      setError(res.error || 'Failed to sign in.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-2 py-6">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 surface-panel overflow-hidden">
        {/* Left Showcase Panel */}
        <div
          className="hidden lg:flex lg:col-span-6 flex-col justify-between p-10 border-r"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-soft)',
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--accent-fg)' }} />
            </div>
            <div>
              <p className="font-display text-base font-bold tracking-tight">FluentEdge</p>
              <p className="text-[11px] font-semibold muted-text uppercase tracking-widest">Spoken English Studio</p>
            </div>
          </div>

          <div className="space-y-6 my-8">
            <div className="space-y-2.5">
              <span
                className="inline-flex items-center px-3 py-1 rounded-lg text-[11px] font-semibold"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                Daily Fluency System
              </span>
              <h1 className="font-display text-3xl font-bold tracking-tight leading-tight">
                Master Spoken English with Calm Consistency.
              </h1>
              <p className="text-sm muted-text leading-relaxed">
                Pick up right where you left off — complete scheduled revision reads, practice in discussions, and track steady growth.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 p-3.5 rounded-2xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-soft)' }}>
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
                >
                  1–4
                </div>
                <div>
                  <p className="text-xs font-bold">4-Stage Revision Engine</p>
                  <p className="text-[11px] muted-text">Smart unlock timers keep every lesson fresh in your memory.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-soft)' }}>
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  AI
                </div>
                <div>
                  <p className="text-xs font-bold">AI Study Assistant &amp; Notes</p>
                  <p className="text-[11px] muted-text">Practice sentences, query lessons, and generate MCQs anytime.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-soft)' }}>
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  #1
                </div>
                <div>
                  <p className="text-xs font-bold">Class Progress &amp; Leaderboard</p>
                  <p className="text-[11px] muted-text">Track daily word counts, reads, and rank with classmates.</p>
                </div>
              </div>
            </div>
          </div>

          <p className="text-[11px] font-medium muted-text">
            FluentEdge • Built for daily spoken English mastery
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-6 p-7 sm:p-12 flex flex-col justify-center space-y-6">
          <div className="space-y-2">
            <div
              className="lg:hidden w-9 h-9 rounded-xl flex items-center justify-center mb-3"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--accent-fg)' }} />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">Welcome Back</h2>
            <p className="text-xs sm:text-sm muted-text">Sign in to your FluentEdge account to continue learning.</p>
          </div>

          {error && (
            <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs rounded-xl font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aman@example.com"
                  className="soft-input w-full pl-10 pr-4 py-2.5 text-xs font-medium font-mono"
                />
                <Mail className="w-4 h-4 muted-text absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="soft-input w-full pl-10 pr-11 py-2.5 text-xs font-medium font-mono"
                />
                <Lock className="w-4 h-4 muted-text absolute left-3.5 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg muted-text hover:opacity-100 transition cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 text-xs accent-btn disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Sign In to Dashboard</span>}
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="text-center text-xs muted-text pt-4 border-t" style={{ borderColor: 'var(--border-soft)' }}>
            <span>Don't have an account yet? </span>
            <Link to="/auth/sign-up" className="font-bold hover:underline" style={{ color: 'var(--accent)' }}>
              Join Free
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
