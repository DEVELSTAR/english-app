import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';

export default function SignUpPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 bg-[#FFFDF9] rounded-[2rem] border-[1.5px] border-[#E5DDD0] shadow-[0_16px_44px_rgba(24,24,27,0.08)] overflow-hidden">
        {/* Left Showcase Panel */}
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-between p-10 bg-[#111C18] text-[#FAF7F2] relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-brand-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-white flex items-center justify-center font-black text-lg shadow-inner">
              FE
            </div>
            <div>
              <p className="text-sm font-black tracking-tight">FluentEdge</p>
              <p className="text-[11px] font-semibold text-indigo-200/80 uppercase tracking-widest">English Academy</p>
            </div>
          </div>

          <div className="relative z-10 space-y-6 my-8">
            <div className="space-y-2.5">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold bg-white/10 border border-white/15 text-indigo-100">
                Free Student Account
              </span>
              <h1 className="font-serif text-3xl font-bold tracking-tight leading-tight text-[#FAF7F2]">
                Build Confident English Fluency Step by Step.
              </h1>
              <p className="text-sm text-indigo-100/80 leading-relaxed">
                Join the classroom, track your 4-stage lesson mastery, write practice sentences, and learn with your private AI tutor.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <div className="w-8 h-8 rounded-xl bg-emerald-400/15 text-emerald-300 flex items-center justify-center shrink-0 font-black text-xs">
                  100%
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Structured Daily Lessons</p>
                  <p className="text-[11px] text-indigo-200/80">Real-life phrases, vocabulary, and grammar made simple.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <div className="w-8 h-8 rounded-xl bg-amber-400/15 text-amber-300 flex items-center justify-center shrink-0 font-black text-xs">
                  Chat
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Classroom Discussion &amp; Notes</p>
                  <p className="text-[11px] text-indigo-200/80">Share examples with classmates and get instant reactions.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <div className="w-8 h-8 rounded-xl bg-sky-400/15 text-sky-300 flex items-center justify-center shrink-0 font-black text-xs">
                  IST
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Smart Revision Reminders</p>
                  <p className="text-[11px] text-indigo-200/80">Never miss a scheduled read with automatic notifications.</p>
                </div>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-[11px] font-medium text-indigo-200/70">
            FluentEdge • Start speaking naturally today
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-6 p-7 sm:p-12 flex flex-col justify-center space-y-6">
          <div className="space-y-2">
            <div className="lg:hidden w-11 h-11 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-500 text-white flex items-center justify-center font-black text-lg shadow-md shadow-brand-500/20 mb-3">
              FE
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#18181B] tracking-tight">Create Free Account</h2>
            <p className="text-xs sm:text-sm text-[#71717A]">Join FluentEdge students mastering confident spoken English.</p>
          </div>

          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-2xl font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Verma"
                  className="w-full pl-10 pr-4 py-3 text-xs rounded-2xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-500/10 transition"
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rahul@example.com"
                  className="w-full pl-10 pr-4 py-3 text-xs rounded-2xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-500/10 transition font-mono"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Create Password</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 text-xs rounded-2xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-500/10 transition font-mono"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-brand-600 hover:bg-brand-500 text-white text-xs font-extrabold rounded-2xl border-b-[3px] border-brand-800 active:border-b active:translate-y-[2px] transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Start Learning Free</span>}
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="text-center text-xs text-slate-500 pt-4 border-t border-slate-100">
            <span>Already have an account? </span>
            <Link to="/auth/sign-in" className="font-bold text-brand-600 hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
