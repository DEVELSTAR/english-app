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
    <aside className="w-full surface-panel overflow-hidden flex flex-col h-full lg:max-h-[calc(100vh-5.5rem)]">
      {/* Segmented Tabs Header */}
      <div
        className="p-2 border-b shrink-0"
        style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)' }}
      >
        <div className="grid grid-cols-3 gap-1 w-full">
          {/* Tab 1: Lesson AI Tutor */}
          <button
            type="button"
            onClick={() => handleTabChange('ai_tutor')}
            className={`px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === 'ai_tutor' ? 'shadow-sm' : 'opacity-70 hover:opacity-100'
            }`}
            style={
              activeTab === 'ai_tutor'
                ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-main)' }
                : { color: 'var(--text-main)' }
            }
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
            <span className="truncate">AI Tutor</span>
          </button>

          {/* Tab 2: Discussion */}
          <button
            type="button"
            onClick={() => handleTabChange('discussion')}
            className={`px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === 'discussion' ? 'shadow-sm' : 'opacity-70 hover:opacity-100'
            }`}
            style={
              activeTab === 'discussion'
                ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-main)' }
                : { color: 'var(--text-main)' }
            }
          >
            <MessageSquare className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
            <span className="truncate">Discussion</span>
            {commentsCount > 0 && (
              <span
                className="text-[10px] font-mono px-1.5 rounded-md"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                {commentsCount}
              </span>
            )}
          </button>

          {/* Tab 3: Notes */}
          <button
            type="button"
            onClick={() => handleTabChange('notes')}
            className={`px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              activeTab === 'notes' ? 'shadow-sm' : 'opacity-70 hover:opacity-100'
            }`}
            style={
              activeTab === 'notes'
                ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-main)' }
                : { color: 'var(--text-main)' }
            }
          >
            <FileText className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
            <span className="truncate">Notes</span>
            {notesCount > 0 && (
              <span
                className="text-[10px] font-mono px-1.5 rounded-md"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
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
