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
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-8 sm:py-12">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 glass-card overflow-hidden">
        {/* Left Showcase Panel */}
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-between p-10 bg-[#050814] text-white relative overflow-hidden border-r border-cyan-400/15">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_75%_at_90%_0%,rgba(6,182,212,0.32),transparent),radial-gradient(ellipse_60%_60%_at_10%_100%,rgba(99,102,241,0.28),transparent)] pointer-events-none animate-pulse-glow" />
          <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full border border-cyan-400/20 border-dashed animate-orbit-slow pointer-events-none" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-white flex items-center justify-center font-display font-bold text-base shadow-sm">
              FE
            </div>
            <div>
              <p className="font-display text-base font-bold tracking-tight">FluentEdge</p>
              <p className="text-[11px] font-semibold text-brand-100/80 uppercase tracking-widest">Fluency Studio</p>
            </div>
          </div>

          <div className="relative z-10 space-y-6 my-8">
            <div className="space-y-2.5">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold bg-mint-400/20 border border-mint-300/35 text-mint-200">
                Daily Fluency System
              </span>
              <h1 className="font-display text-3xl font-bold tracking-tight leading-tight text-white">
                Master Spoken English with Spaced Repetition.
              </h1>
              <p className="text-sm text-brand-100/90 leading-relaxed">
                Pick up right where you left off — complete your scheduled reads, practice in the class chatroom, and climb the leaderboard.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15">
                <div className="w-8 h-8 rounded-xl bg-mint-400 text-slate-950 flex items-center justify-center shrink-0 font-bold text-xs">
                  1–4
                </div>
                <div>
                  <p className="text-xs font-bold text-white">4-Stage Revision Engine</p>
                  <p className="text-[11px] text-brand-100/80">Smart unlock timers keep every lesson fresh in your memory.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15">
                <div className="w-8 h-8 rounded-xl bg-white/20 text-white flex items-center justify-center shrink-0 font-bold text-xs">
                  AI
                </div>
                <div>
                  <p className="text-xs font-bold text-white">AI Study Assistant &amp; Notes</p>
                  <p className="text-[11px] text-brand-100/80">Practice sentences, query lessons, and generate MCQs anytime.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15">
                <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 font-bold text-xs">
                  #1
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Live Class Leaderboard</p>
                  <p className="text-[11px] text-brand-100/80">Track daily word counts, reads, and rank with classmates.</p>
                </div>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-[11px] font-medium text-brand-100/70">
            FluentEdge • Built for daily spoken English mastery
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-6 p-7 sm:p-12 flex flex-col justify-center space-y-6">
          <div className="space-y-2">
            <div className="lg:hidden w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-mint-500 text-white flex items-center justify-center font-display font-bold text-base shadow-md mb-3">
              FE
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Welcome Back</h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Sign in to your FluentEdge account to continue learning.</p>
          </div>

          {error && (
            <div className="p-3.5 bg-coral-500/10 border border-coral-500/30 text-coral-600 dark:text-coral-400 text-xs rounded-xl font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aman@example.com"
                  className="w-full pl-10 pr-4 py-2.5 text-xs font-medium rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/75 dark:bg-slate-950/60 focus:outline-none focus:ring-2 focus:ring-brand-500/35 transition font-mono"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-11 py-2.5 text-xs font-medium rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/75 dark:bg-slate-950/60 focus:outline-none focus:ring-2 focus:ring-brand-500/35 transition font-mono"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white transition cursor-pointer"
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
              className="w-full py-3 bg-gradient-to-r from-cyan-400 to-brand-500 hover:brightness-110 text-slate-950 text-xs font-bold rounded-xl shadow-[0_0_24px_rgba(6,182,212,0.35)] holo-btn disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Sign In to Dashboard</span>}
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="text-center text-xs text-slate-500 dark:text-slate-400 pt-4 border-t border-slate-200/60 dark:border-white/10">
            <span>Don't have an account yet? </span>
            <Link to="/auth/sign-up" className="font-bold text-brand-600 dark:text-brand-400 hover:underline">
              Join Free
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
