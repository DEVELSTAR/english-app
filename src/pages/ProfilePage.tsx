import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { PROFILE_ICON_OPTIONS, getUserProfileIcon } from '../lib/profileIcons';
import { User, Mail, KeyRound, Eye, EyeOff, Copy, Check, Save, Loader2 } from 'lucide-react';

export default function ProfilePage() {
  const { currentUser, updateProfile } = useAuth();

  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email_address || '');
  const [selectedIcon, setSelectedIcon] = useState<string>(getUserProfileIcon(currentUser));
  const [newPassword, setNewPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleCopyCurrentPassword = () => {
    if (!currentUser?.plain_password) return;
    navigator.clipboard.writeText(currentUser.plain_password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const res = await updateProfile({
        name: name.trim(),
        email_address: email.trim(),
        profile_icon: selectedIcon,
        ...(newPassword ? { password: newPassword } : {}),
      });

      if (res.success) {
        setSuccessMessage('Profile settings updated successfully!');
        setNewPassword('');
      } else {
        setErrorMessage(res.error || 'Failed to update profile.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error updating profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const activeAvatar = PROFILE_ICON_OPTIONS.find((o) => o.id === selectedIcon)?.emoji || '🌟';

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="surface-panel p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Student Profile &amp; Settings</h1>
          <p className="text-xs muted-text mt-0.5">
            Customize your learning avatar, manage account credentials, and check your saved password
          </p>
        </div>
      </div>

      {successMessage && (
        <div
          className="p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2"
          style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
        >
          <Check className="w-4 h-4" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 text-rose-500 rounded-2xl text-xs font-semibold">
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Student ID Card Preview & Password Recovery */}
        <div className="lg:col-span-4 space-y-5">
          <div className="surface-panel overflow-hidden">
            <div
              className="h-20 relative border-b"
              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)' }}
            >
              <div
                className="absolute -bottom-7 left-6 w-14 h-14 rounded-2xl border shadow-sm flex items-center justify-center text-2xl"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-soft)' }}
              >
                {activeAvatar}
              </div>
            </div>
            <div className="pt-10 pb-6 px-6 space-y-2">
              <span
                className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[10px] font-semibold"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                FluentEdge Student
              </span>
              <h2 className="font-display text-lg font-bold truncate">{name || currentUser?.name || 'Student'}</h2>
              <p className="text-xs font-mono muted-text truncate">{email || '—'}</p>
            </div>
          </div>

          {/* Current Saved Password Display (Plain Password Recovery) */}
          {currentUser?.plain_password && (
            <div className="p-5 glass-card space-y-3">
              <div>
                <span className="text-xs font-bold text-slate-900 block">Saved Plain Password</span>
                <span className="text-[11px] text-slate-500">Quick recovery for your account</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-xs bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 text-slate-800 flex-1 min-w-0 truncate">
                  {showCurrentPassword ? currentUser.plain_password : '••••••••••••'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="p-2 text-slate-500 hover:text-slate-800 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer transition"
                  title="Toggle visibility"
                >
                  {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={handleCopyCurrentPassword}
                  className="inline-flex items-center gap-1 px-3 py-2 bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:border-brand-500 cursor-pointer transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Settings Form */}
        <form onSubmit={handleSave} className="lg:col-span-8 space-y-6">
          {/* Avatar Picker */}
          <div className="glass-card p-6 sm:p-8 space-y-4">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Choose Your Avatar Icon</h3>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {PROFILE_ICON_OPTIONS.map((opt) => {
                const isSelected = selectedIcon === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedIcon(opt.id)}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border transition cursor-pointer ${
                      isSelected
                        ? 'border-brand-500 bg-brand-500/15 shadow-sm ring-1 ring-brand-500/40'
                        : 'border-slate-200/80 dark:border-white/10 bg-slate-50/60 dark:bg-white/5 hover:border-brand-400/50'
                    }`}
                  >
                    <span className="text-2xl mb-1">{opt.emoji}</span>
                    <span className="text-[10px] font-bold text-slate-700 truncate max-w-full">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Credentials Form */}
          <div className="glass-card p-6 sm:p-8 space-y-4">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Account Credentials</h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs font-medium rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-slate-950/50 focus:outline-none focus:ring-2 focus:ring-brand-500/35 transition"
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
                  className="w-full pl-10 pr-4 py-2.5 text-xs font-medium rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-slate-950/50 focus:outline-none focus:ring-2 focus:ring-brand-500/35 transition font-mono"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                New Password (leave blank to keep current)
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full pl-10 pr-4 py-2.5 text-xs font-medium rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-slate-950/50 focus:outline-none focus:ring-2 focus:ring-brand-500/35 transition font-mono"
                />
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs accent-btn disabled:opacity-50 cursor-pointer"
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
