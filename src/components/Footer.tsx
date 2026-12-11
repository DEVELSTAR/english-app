import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Footer() {
  const { isStudent } = useAuth();

  return (
    <footer className="border-t border-[#E5DDD0] bg-[#FFFDF9]/80 mt-16 py-7 text-xs text-[#71717A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-full bg-[#18181B] text-[#FAF7F2] font-serif font-bold text-[11px] flex items-center justify-center">
            FE
          </span>
          <span className="font-serif font-bold text-[#18181B] tracking-tight text-sm">FluentEdge</span>
          <span className="text-[#D6CEC0]">•</span>
          <span className="font-medium text-[#71717A]">AkibWorks</span>
        </div>
      </div>
    </footer>
  );
}
