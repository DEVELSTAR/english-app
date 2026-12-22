import React, { useState, useEffect } from 'react';
import { Sparkles, MessageSquare, FileText } from 'lucide-react';
import { Lesson } from '../../types/database';
import AiTutor from './AiTutor';
import ChatRoom from './ChatRoom';
import LessonNotes from './LessonNotes';

interface LessonSidebarProps {
  lesson: Lesson;
}

type TabType = 'ai_tutor' | 'discussion' | 'notes';

export default function LessonSidebar({ lesson }: LessonSidebarProps) {
  const [activeTab, setActiveTab] = useState<TabType>('ai_tutor');
  const [commentsCount, setCommentsCount] = useState<number>(0);
  const [notesCount, setNotesCount] = useState<number>(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('fluentedge_sidebar_tab') as TabType;
      if (saved && ['ai_tutor', 'discussion', 'notes'].includes(saved)) {
        setActiveTab(saved);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    try {
      localStorage.setItem('fluentedge_sidebar_tab', tab);
    } catch {
      // ignore
    }
  };

  return (
    <aside className="w-full glass-card overflow-hidden flex flex-col h-full lg:max-h-[calc(100vh-4rem)]">
      {/* Glass Segmented Tabs Header */}
      <div className="p-2.5 bg-slate-100/70 dark:bg-white/5 border-b border-slate-200/70 dark:border-white/10 shrink-0">
        <div className="grid grid-cols-3 gap-1.5 w-full">
          {/* Tab 1: Lesson AI Tutor */}
          <button
            type="button"
            onClick={() => handleTabChange('ai_tutor')}
            className={`px-2.5 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === 'ai_tutor'
                ? 'bg-gradient-to-r from-cyan-400 to-brand-500 text-slate-950 shadow-[0_0_16px_rgba(34,211,238,0.3)]'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/5'
            }`}
          >
            <Sparkles className={`w-3.5 h-3.5 shrink-0 ${activeTab === 'ai_tutor' ? 'text-slate-950' : 'text-brand-500'}`} />
            <span className="truncate">AI Tutor</span>
          </button>

          {/* Tab 2: Discussion */}
          <button
            type="button"
            onClick={() => handleTabChange('discussion')}
            className={`px-2.5 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === 'discussion'
                ? 'bg-gradient-to-r from-mint-600 to-mint-500 text-white shadow-sm shadow-mint-600/20'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/5'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Discussion</span>
            {commentsCount > 0 && (
              <span
                className={`text-[10px] font-mono px-1.5 rounded-full ${
                  activeTab === 'discussion'
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                }`}
              >
                {commentsCount}
              </span>
            )}
          </button>

          {/* Tab 3: Notes */}
          <button
            type="button"
            onClick={() => handleTabChange('notes')}
            className={`px-2.5 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === 'notes'
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm shadow-amber-500/20'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/5'
            }`}
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Notes</span>
            {notesCount > 0 && (
              <span
                className={`text-[10px] font-mono px-1.5 rounded-full ${
                  activeTab === 'notes'
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                }`}
              >
                {notesCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Tab Panels */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'ai_tutor' && <AiTutor lesson={lesson} />}
        {activeTab === 'discussion' && (
          <ChatRoom lesson={lesson} onCommentCountChange={(count) => setCommentsCount(count)} />
        )}
        {activeTab === 'notes' && (
          <LessonNotes lesson={lesson} onNotesCountChange={(count) => setNotesCount(count)} />
        )}
      </div>
    </aside>
  );
}
