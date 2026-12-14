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
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white rounded-[2rem] border-2 border-slate-900 shadow-[0_8px_0_0_#0F172A] overflow-hidden">
        {/* Left Showcase Panel */}
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-between p-10 bg-mint-500 text-slate-900 border-r-2 border-slate-900 relative overflow-hidden">
          <div className="absolute -top-14 -right-14 w-48 h-48 bg-mint-400 rounded-full border-2 border-slate-900/15 pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-white/25 rounded-3xl rotate-12 pointer-events-none" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white border-2 border-slate-900 text-brand-600 flex items-center justify-center font-display font-black text-lg shadow-[0_3px_0_0_#0F172A]">
              FE
            </div>
            <div>
              <p className="font-display text-base font-black tracking-tight text-slate-900">FluentEdge</p>
              <p className="text-[11px] font-extrabold text-slate-800 uppercase tracking-widest">Fluency Studio</p>
            </div>
          </div>

          <div className="relative z-10 space-y-6 my-8">
            <div className="space-y-2.5">
              <span className="inline-flex items-center px-3 py-1 rounded-xl text-[11px] font-black bg-accent-400 border-2 border-slate-900 text-slate-900 shadow-[0_2px_0_0_#0F172A]">
                Free Student Account
              </span>
              <h1 className="font-display text-3xl font-black tracking-tight leading-tight text-slate-900">
                Build Confident English Fluency Step by Step.
              </h1>
              <p className="text-sm text-slate-800 leading-relaxed font-semibold">
                Join the classroom, track your 4-stage lesson mastery, write practice sentences, and learn with your private AI tutor.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/70 border-2 border-slate-900">
                <div className="w-8 h-8 rounded-xl bg-brand-600 border-2 border-slate-900 text-white flex items-center justify-center shrink-0 font-black text-[10px]">
                  100%
                </div>
                <div>
                  <p className="text-xs font-black text-slate-900">Structured Daily Lessons</p>
                  <p className="text-[11px] text-slate-700 font-medium">Real-life phrases, vocabulary, and grammar made simple.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/70 border-2 border-slate-900">
                <div className="w-8 h-8 rounded-xl bg-accent-400 border-2 border-slate-900 text-slate-900 flex items-center justify-center shrink-0 font-black text-[10px]">
                  Chat
                </div>
                <div>
                  <p className="text-xs font-black text-slate-900">Classroom Discussion &amp; Notes</p>
                  <p className="text-[11px] text-slate-700 font-medium">Share examples with classmates and get instant reactions.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/70 border-2 border-slate-900">
                <div className="w-8 h-8 rounded-xl bg-sky-300 border-2 border-slate-900 text-slate-900 flex items-center justify-center shrink-0 font-black text-[10px]">
                  IST
                </div>
                <div>
                  <p className="text-xs font-black text-slate-900">Smart Revision Reminders</p>
                  <p className="text-[11px] text-slate-700 font-medium">Never miss a scheduled read with automatic notifications.</p>
                </div>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-[11px] font-extrabold text-slate-800">
            FluentEdge • Start speaking naturally today
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-6 p-7 sm:p-12 flex flex-col justify-center space-y-6">
          <div className="space-y-2">
            <div className="lg:hidden w-11 h-11 rounded-2xl bg-brand-600 border-2 border-slate-900 text-white flex items-center justify-center font-display font-black text-lg shadow-[0_3px_0_0_#0F172A] mb-3">
              FE
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Create Free Account</h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium">Join FluentEdge students mastering confident spoken English.</p>
          </div>

          {error && (
            <div className="p-3.5 bg-coral-50 border-2 border-coral-500 text-coral-600 text-xs rounded-2xl font-extrabold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold text-slate-800 mb-1.5">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Verma"
                  className="w-full pl-10 pr-4 py-3 text-xs font-semibold rounded-2xl border-2 border-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 transition"
                />
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-800 mb-1.5">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rahul@example.com"
                  className="w-full pl-10 pr-4 py-3 text-xs font-semibold rounded-2xl border-2 border-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 transition font-mono"
                />
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-800 mb-1.5">Create Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-11 py-3 text-xs font-semibold rounded-2xl border-2 border-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 transition font-mono"
                />
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition cursor-pointer"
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
              className="w-full py-3.5 bg-brand-600 hover:bg-brand-500 text-white text-xs rounded-2xl tactile-btn disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Start Learning Free</span>}
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="text-center text-xs text-slate-600 font-medium pt-4 border-t-2 border-slate-100">
            <span>Already have an account? </span>
            <Link to="/auth/sign-in" className="font-black text-brand-600 hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
