import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getProfileIconMeta } from '../../lib/profileIcons';
import { api } from '../../services/api';
import { LessonChatMessage, ChatSession } from '../../types/database';
import { MarkdownContent } from '../common/MarkdownContent';
import { formatTimeAgo } from '../../lib/dateUtils';
import {
  speakText,
  stopSpeaking,
  AudioRecorder,
  LiveSpeechRecognizer,
} from '../../lib/voice';
import {
  Sparkles,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Trash2,
  Loader2,
  Bot,
  Database,
  MessageSquarePlus,
  History,
  ArrowLeft,
  LogIn,
  UserPlus,
  X,
} from 'lucide-react';

interface PrivateTutorCardProps {
  onClose?: () => void;
}

export default function PrivateTutorCard({ onClose }: PrivateTutorCardProps = {}) {
  const { currentUser } = useAuth();
  const userIconMeta = getProfileIconMeta(currentUser?.profile_icon);

  const [messages, setMessages] = useState<LessonChatMessage[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<number | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<number | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const recorderRef = useRef<AudioRecorder | null>(null);
  const recognizerRef = useRef<LiveSpeechRecognizer | null>(null);

  // Load latest chat session on mount if authenticated
  useEffect(() => {
    if (!currentUser) return;

    async function loadLatestSession() {
      setIsHistoryLoading(true);
      try {
        const sessionList = await api.getChatSessions();
        setSessions(sessionList || []);
        if (sessionList && sessionList.length > 0) {
          const latest = sessionList[0];
          setActiveSessionId(latest.id);
          const msgs = await api.getChatSessionMessages(latest.id);
          setMessages(msgs || []);
        } else {
          setActiveSessionId(null);
          setMessages([]);
        }
      } catch {
        // ignore
      } finally {
        setIsHistoryLoading(false);
      }
    }
    loadLatestSession();
  }, [currentUser]);

  // Scroll to bottom of chat messages
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async (customMessage?: string) => {
    const textToSend = customMessage || inputValue.trim();
    if (!textToSend || isLoading) return;

    const userMsg: LessonChatMessage = {
      id: Date.now(),
      role: 'user',
      content: textToSend,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customMessage) setInputValue('');
    setIsLoading(true);

    try {
      const res = await api.sendAIChat({
        lesson_id: null, // Private general tutor mode
        session_id: activeSessionId,
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
        user_message: textToSend,
      });

      if (res.session_id) {
        setActiveSessionId(res.session_id);
      }

      const aiMsg: LessonChatMessage = {
        id: Date.now() + 1,
        role: 'model',
        content: res.reply,
        dbUsed: Boolean(res.dbUsed),
        created_at: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, aiMsg]);

      // Auto speak response
      speakText(res.reply, () => {
        setSpeakingMessageId(null);
      });
      setSpeakingMessageId(aiMsg.id);
    } catch (err: any) {
      alert(err.message || 'Failed to communicate with AI Tutor. Please verify Gemini API settings.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setShowHistory(false);
    setActiveSessionId(null);
    setMessages([]);
    setInputValue('');
    stopSpeaking();
    setSpeakingMessageId(null);
  };

  const handleToggleHistory = async () => {
    const next = !showHistory;
    setShowHistory(next);
    if (next) {
      setIsHistoryLoading(true);
      try {
        const sessionList = await api.getChatSessions();
        setSessions(sessionList || []);
      } catch {
        // ignore
      } finally {
        setIsHistoryLoading(false);
      }
    }
  };

  const handleSelectSession = async (session: ChatSession) => {
    setIsHistoryLoading(true);
    try {
      const msgs = await api.getChatSessionMessages(session.id);
      setActiveSessionId(session.id);
      setMessages(msgs || []);
      setShowHistory(false);
    } catch {
      // ignore
    } finally {
      setIsHistoryLoading(false);
    }
  };

  const handleDeleteSession = async (e: React.MouseEvent, sessionId: number) => {
    e.stopPropagation();
    try {
      await api.deleteChatSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      if (activeSessionId === sessionId) {
        setActiveSessionId(null);
        setMessages([]);
      }
    } catch {
      // ignore
    }
  };

  const handleClearCurrentChat = async () => {
    if (!window.confirm('Are you sure you want to delete this chat?')) return;
    try {
      if (activeSessionId) {
        await api.deleteChatSession(activeSessionId);
        setSessions((prev) => prev.filter((s) => s.id !== activeSessionId));
      }
      setMessages([]);
      setActiveSessionId(null);
      stopSpeaking();
      setSpeakingMessageId(null);
    } catch (err: any) {
      alert(err.message || 'Failed to delete current chat.');
    }
  };

  const handleDeleteMessage = async (msgId: number) => {
    try {
      await api.deleteChatMessage(msgId);
      setMessages((prev) => prev.filter((m) => m.id !== msgId));
      if (speakingMessageId === msgId) {
        stopSpeaking();
        setSpeakingMessageId(null);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to delete message.');
    }
  };

  const handlePlayTTS = (msgId: number, content: string) => {
    if (speakingMessageId === msgId) {
      stopSpeaking();
      setSpeakingMessageId(null);
    } else {
      stopSpeaking();
      setSpeakingMessageId(msgId);
      speakText(content, () => {
        setSpeakingMessageId(null);
      });
    }
  };

  const toggleRecording = async () => {
    if (isRecording) {
      setIsRecording(false);
      try {
        const audio = await recorderRef.current?.stop();
        recognizerRef.current?.stop();

        if (audio && audio.base64) {
          setIsLoading(true);
          const res = await api.sendAIChat({
            lesson_id: null,
            session_id: activeSessionId,
            messages: messages.map((m) => ({ role: m.role, content: m.content })),
            audio_data: { base64: audio.base64, mimeType: audio.mimeType },
          });

          if (res.session_id) {
            setActiveSessionId(res.session_id);
          }

          const aiMsg: LessonChatMessage = {
            id: Date.now() + 1,
            role: 'model',
            content: res.reply,
            dbUsed: Boolean(res.dbUsed),
            created_at: new Date().toISOString(),
          };

          setMessages((prev) => [...prev, aiMsg]);
          speakText(res.reply, () => setSpeakingMessageId(null));
          setSpeakingMessageId(aiMsg.id);
        }
      } catch (err: any) {
        alert(err.message || 'Failed to process audio recording');
      } finally {
        setIsLoading(false);
      }
    } else {
      try {
        const recorder = new AudioRecorder();
        await recorder.start();
        recorderRef.current = recorder;

        const recognizer = new LiveSpeechRecognizer(
          (text) => setInputValue((prev) => (prev ? `${prev} ${text}` : text)),
          () => { }
        );
        recognizer.start();
        recognizerRef.current = recognizer;

        setIsRecording(true);
      } catch (err: any) {
        alert(err.message || 'Microphone access denied or not supported in this browser.');
      }
    }
  };

  const QUICK_PROMPTS = [
    '📊 How many lessons are there & how many have I completed?',
    '📝 Create 5 MCQs from the lessons I have completed',
    '🎯 Quiz me on phrases I learned so far',
    '☕ Roleplay: Ordering coffee at a cafe',
    '✍️ Check my sentence: "I will revert back to you"',
  ];

  return (
    <section className="holo-card overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-slate-200/70 dark:border-cyan-400/15 flex items-center justify-between bg-gradient-to-r from-cyan-500/10 via-transparent to-indigo-500/10 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 via-brand-500 to-indigo-600 text-slate-950 flex items-center justify-center font-bold text-sm shadow-[0_0_16px_rgba(6,182,212,0.35)]">
              🎓
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-mint-400 ring-2 ring-white dark:ring-[#0b1020] animate-pulse" />
          </div>

          <div className="flex items-center gap-2">
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white tracking-tight">
              AI Study Assistant
            </h2>
          </div>
        </div>

        {currentUser && (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleHistory}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold rounded-xl border transition cursor-pointer ${
                showHistory
                  ? 'bg-gradient-to-r from-cyan-400 to-brand-500 text-slate-950 border-transparent shadow-[0_0_14px_rgba(34,211,238,0.35)]'
                  : 'bg-white/70 dark:bg-white/[0.04] hover:bg-brand-500/10 text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-cyan-400/20'
              }`}
              title="View past chat history"
              aria-label="Chat history"
            >
              <History className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">History</span>
            </button>

            {messages.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={handleNewChat}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-white/70 dark:bg-white/[0.04] hover:bg-brand-500/10 border border-slate-200/80 dark:border-cyan-400/20 rounded-xl transition cursor-pointer"
                  title="Start a fresh conversation"
                  aria-label="New chat"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5 text-brand-500 dark:text-cyan-400" />
                  <span className="hidden sm:inline">New</span>
                </button>
                <button
                  type="button"
                  onClick={handleClearCurrentChat}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold text-coral-600 dark:text-coral-400 bg-coral-500/10 hover:bg-coral-500/15 border border-coral-500/20 rounded-xl transition cursor-pointer"
                  title="Delete current chat"
                  aria-label="Clear current chat"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Clear</span>
                </button>
              </>
            )}

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl bg-white/70 dark:bg-white/[0.05] hover:bg-slate-200/70 dark:hover:bg-white/10 border border-slate-200/80 dark:border-cyan-400/20 text-slate-600 dark:text-slate-300 transition cursor-pointer"
                title="Minimize AI Co-Pilot"
                aria-label="Close AI Co-Pilot"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Body: Authenticated Chat OR Guest Login CTA */}
      {!currentUser ? (
        <div className="p-8 sm:p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-brand-500/15 border border-brand-500/25 text-brand-600 dark:text-brand-300 flex items-center justify-center text-2xl mx-auto">
            ✨
          </div>
          <div className="max-w-md mx-auto space-y-2">
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Meet Akib Sir, Your 1-on-1 English Coach
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Sign in to practice speaking anytime, get immediate grammatical corrections, translate Hindi thoughts into fluent English, and build natural confidence.
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              to="/auth/sign-in"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 text-white font-semibold text-xs shadow-md shadow-brand-600/20 hover:opacity-95 transition"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In to Chat</span>
            </Link>
            <Link
              to="/auth/sign-up"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100/80 dark:bg-white/5 text-slate-800 dark:text-white font-semibold text-xs border border-slate-200/80 dark:border-white/10 hover:bg-slate-200/70 transition"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Join Free</span>
            </Link>
          </div>
        </div>
      ) : showHistory ? (
        <div className="flex flex-col h-[430px] sm:h-[470px] bg-slate-50/40 dark:bg-slate-950/20">
          <div className="px-4 py-3 border-b border-slate-200/70 dark:border-white/10 bg-white/60 dark:bg-slate-900/60 flex items-center justify-between shrink-0">
            <button
              type="button"
              onClick={() => setShowHistory(false)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-brand-600 dark:hover:text-brand-400 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Chat</span>
            </button>
            <span className="text-[11px] font-semibold text-slate-400">
              {sessions.length} {sessions.length === 1 ? 'chat' : 'chats'}
            </span>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-2">
            {isHistoryLoading ? (
              <div className="py-16 text-center text-slate-400 flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-brand-500" />
                <span className="text-xs font-semibold">Loading chat history...</span>
              </div>
            ) : sessions.length === 0 ? (
              <div className="py-16 text-center space-y-2">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">No saved conversations yet</p>
                <p className="text-[11px] text-slate-500">Start chatting with Akib Sir and your sessions will appear here.</p>
              </div>
            ) : (
              sessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => handleSelectSession(session)}
                  className={`w-full text-left p-3.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                    activeSessionId === session.id
                      ? 'bg-brand-500/15 border-brand-500/40 dark:bg-brand-500/20'
                      : 'bg-white/75 dark:bg-white/5 border-slate-200/70 dark:border-white/10 hover:border-brand-400/50'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-xs font-extrabold text-slate-900 line-clamp-1">{session.title}</p>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
                      <span>{session.message_count} {session.message_count === 1 ? 'message' : 'messages'}</span>
                      <span>•</span>
                      <span>{formatTimeAgo(session.updated_at)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteSession(e, session.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-coral-600 hover:bg-coral-50 transition cursor-pointer shrink-0"
                    title="Delete chat session"
                    aria-label="Delete session"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col h-[430px] sm:h-[470px]">
          {/* Scrollable Messages Thread */}
          <div ref={scrollContainerRef} className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/40">
            {isHistoryLoading ? (
              <div className="py-20 text-center text-slate-400 flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
                <span className="text-xs font-semibold">Connecting to Akib Sir...</span>
              </div>
            ) : messages.length === 0 ? (
              <div className="py-6 px-2 space-y-5">
                <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs space-y-2 max-w-lg">
                  <div className="flex items-center gap-2">
                    <span className="text-base">👋</span>
                    <span className="text-xs font-black text-slate-900">Namaste {currentUser.name}!</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    I am your 1-on-1 English tutor &amp; study assistant. Ask me to practice speaking, query your lessons/progress, or generate MCQs from what you&apos;ve completed!
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1">
                    Quick Practice Ideas
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => handleSend(prompt)}
                        className="text-left text-xs bg-white hover:bg-brand-50 hover:text-brand-700 text-slate-700 p-2.5 rounded-2xl border border-slate-200/90 hover:border-brand-300 transition-all cursor-pointer shadow-2xs active:scale-95"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === 'user';
                const isSpeakingNow = speakingMessageId === msg.id;

                return (
                  <div
                    key={msg.id}
                    className={`flex gap-2.5 items-start ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 shadow-2xs border border-slate-200/60 ${isUser ? userIconMeta.color : 'bg-brand-600 text-white'
                        }`}
                      title={isUser ? currentUser.name : 'Akib Sir'}
                    >
                      {isUser ? (
                        <span className="leading-none">{userIconMeta.emoji}</span>
                      ) : (
                        <Bot className="w-3.5 h-3.5" />
                      )}
                    </div>

                    <div
                      className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-3 text-xs leading-relaxed ${isUser
                        ? 'bg-brand-600 text-white shadow-xs'
                        : 'bg-white text-slate-800 border border-slate-200/90 shadow-2xs'
                        }`}
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      ) : (
                        <MarkdownContent content={msg.content} />
                      )}

                      {isUser && (
                        <div className="pt-1.5 mt-1.5 border-t border-brand-500/40 flex items-center justify-end">
                          <button
                            type="button"
                            onClick={() => handleDeleteMessage(msg.id)}
                            className="inline-flex items-center gap-1 text-[10px] text-brand-200 hover:text-white transition cursor-pointer"
                            title="Delete this message"
                          >
                            <Trash2 className="w-2.5 h-2.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}

                      {!isUser && (
                        <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-500">Akib Sir</span>
                            {msg.dbUsed && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-mint-100 text-mint-700 font-bold">
                                <Database className="w-2.5 h-2.5" />
                                DB Read-Only
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handlePlayTTS(msg.id, msg.content)}
                              className="inline-flex items-center gap-1 text-brand-600 hover:text-brand-700 font-semibold cursor-pointer"
                            >
                              {isSpeakingNow ? (
                                <>
                                  <VolumeX className="w-3 h-3 text-rose-500" />
                                  <span className="text-rose-500">Stop</span>
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3 h-3" />
                                  <span>Listen</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteMessage(msg.id)}
                              className="inline-flex items-center gap-1 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                              title="Delete this message"
                            >
                              <Trash2 className="w-2.5 h-2.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-brand-600 font-medium p-2.5 bg-brand-50 rounded-2xl w-fit border border-brand-200/60">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Akib Sir is typing...</span>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <div className="p-3 bg-white/60 dark:bg-slate-900/60 border-t border-slate-200/70 dark:border-white/10 space-y-2 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              {/* Mic Audio Button */}
              <button
                type="button"
                onClick={toggleRecording}
                className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs transition cursor-pointer shrink-0 border ${
                  isRecording
                    ? 'bg-coral-500 text-white border-coral-400 animate-pulse'
                    : 'bg-white/80 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-white/10'
                }`}
                title={isRecording ? 'Stop Recording' : 'Speak via Microphone'}
                aria-label="Microphone"
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              {/* Text Input */}
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask Akib Sir in English or Hinglish..."
                disabled={isLoading}
                className="flex-1 bg-white/85 dark:bg-slate-950/60 border border-slate-200/80 dark:border-white/10 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/35 transition"
              />

              {/* Send Button */}
              <button
                type="submit"
                disabled={isLoading || !inputValue.trim()}
                className="w-9 h-9 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 hover:opacity-95 disabled:opacity-40 text-white shadow-md shadow-brand-600/20 flex items-center justify-center transition cursor-pointer shrink-0"
                aria-label="Send message"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
