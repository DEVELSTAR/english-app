import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Footer() {
  const { isStudent } = useAuth();

  return (
    <footer className="border-t border-slate-200/80 bg-white/80 backdrop-blur-xs mt-16 py-6 text-xs text-slate-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-brand-600 text-white font-black text-[10px] flex items-center justify-center">
            FE
          </span>
          <span className="font-bold text-slate-800 tracking-tight">FluentEdge</span>
          <span className="text-slate-300">•</span>
          <span className="font-medium text-slate-500">AkibWorks</span>
        </div>

        {isStudent && (
          <div className="flex items-center gap-5 font-semibold text-slate-500">
            <Link to="/" className="hover:text-brand-600 transition">Home</Link>
            <Link to="/lessons" className="hover:text-brand-600 transition">Lessons</Link>
            <Link to="/notes" className="hover:text-brand-600 transition">My Notes</Link>
            <Link to="/leaderboard" className="hover:text-brand-600 transition">Leaderboard</Link>
          </div>
        )}
      </div>
    </footer>
  );
}
