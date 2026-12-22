import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';

export default function SignUpPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const res = await register(name, email, password);
    if (res.success) {
      navigate('/');
    } else {
      setError(res.error || 'Failed to create student account.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-8 sm:py-12">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 glass-card overflow-hidden">
        {/* Left Showcase Panel */}
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-between p-10 bg-[#050814] text-white relative overflow-hidden border-r border-cyan-400/15">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_75%_at_90%_0%,rgba(16,185,129,0.28),transparent),radial-gradient(ellipse_60%_60%_at_10%_100%,rgba(6,182,212,0.28),transparent)] pointer-events-none animate-pulse-glow" />
          <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full border border-mint-400/20 border-dashed animate-orbit-slow pointer-events-none" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-white flex items-center justify-center font-display font-bold text-base shadow-sm">
              FE
            </div>
            <div>
              <p className="font-display text-base font-bold tracking-tight">FluentEdge</p>
              <p className="text-[11px] font-semibold text-mint-100/80 uppercase tracking-widest">Fluency Studio</p>
            </div>
          </div>

          <div className="relative z-10 space-y-6 my-8">
            <div className="space-y-2.5">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold bg-white/15 border border-white/25 text-white">
                Free Student Account
              </span>
              <h1 className="font-display text-3xl font-bold tracking-tight leading-tight text-white">
                Build Confident English Fluency Step by Step.
              </h1>
              <p className="text-sm text-mint-50/90 leading-relaxed">
                Join the classroom, track your 4-stage lesson mastery, write practice sentences, and learn with your AI study assistant.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15">
                <div className="w-8 h-8 rounded-xl bg-brand-500 text-white flex items-center justify-center shrink-0 font-bold text-[10px]">
                  100%
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Structured Daily Lessons</p>
                  <p className="text-[11px] text-mint-100/80">Real-life phrases, vocabulary, and grammar made simple.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15">
                <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 font-bold text-[10px]">
                  Chat
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Classroom Discussion &amp; Notes</p>
                  <p className="text-[11px] text-mint-100/80">Share examples with classmates and get instant reactions.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15">
                <div className="w-8 h-8 rounded-xl bg-white/20 text-white flex items-center justify-center shrink-0 font-bold text-[10px]">
                  IST
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Smart Revision Reminders</p>
                  <p className="text-[11px] text-mint-100/80">Never miss a scheduled read with automatic notifications.</p>
                </div>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-[11px] font-medium text-mint-100/75">
            FluentEdge • Start speaking naturally today
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-6 p-7 sm:p-12 flex flex-col justify-center space-y-6">
          <div className="space-y-2">
            <div className="lg:hidden w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-mint-500 text-white flex items-center justify-center font-display font-bold text-base shadow-md mb-3">
              FE
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Create Free Account</h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Join FluentEdge students mastering confident spoken English.</p>
          </div>

          {error && (
            <div className="p-3.5 bg-coral-500/10 border border-coral-500/30 text-coral-600 dark:text-coral-400 text-xs rounded-xl font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Verma"
                  className="w-full pl-10 pr-4 py-2.5 text-xs font-medium rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/75 dark:bg-slate-950/60 focus:outline-none focus:ring-2 focus:ring-brand-500/35 transition"
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rahul@example.com"
                  className="w-full pl-10 pr-4 py-2.5 text-xs font-medium rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/75 dark:bg-slate-950/60 focus:outline-none focus:ring-2 focus:ring-brand-500/35 transition font-mono"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Create Password</label>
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
              className="w-full py-3 bg-gradient-to-r from-cyan-400 to-mint-400 hover:brightness-110 text-slate-950 text-xs font-bold rounded-xl shadow-[0_0_24px_rgba(6,182,212,0.35)] holo-btn disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Start Learning Free</span>}
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="text-center text-xs text-slate-500 dark:text-slate-400 pt-4 border-t border-slate-200/60 dark:border-white/10">
            <span>Already have an account? </span>
            <Link to="/auth/sign-in" className="font-bold text-brand-600 dark:text-brand-400 hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
