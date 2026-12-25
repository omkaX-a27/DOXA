import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { LogOut, Trash2, X } from 'lucide-react';
import {
  MARK_WEIGHTS,
  SETTINGS_LANGUAGE_OPTIONS,
  type MarkWeight,
  type StudyLanguageCode,
  type UserPreferences,
} from '../data/doxaData';

interface SettingsModalProps {
  open: boolean;
  displayName: string;
  email: string;
  isDemo: boolean;
  preferences: UserPreferences;
  savedCount: number;
  onUpdatePreferences: (next: Partial<UserPreferences>) => void;
  onClearHistory: () => void;
  onLogout: () => Promise<void>;
  onClose: () => void;
}

export function SettingsModal({
  open,
  displayName,
  email,
  isDemo,
  preferences,
  savedCount,
  onUpdatePreferences,
  onClearHistory,
  onLogout,
  onClose,
}: SettingsModalProps) {
  const prefersReduced = useReducedMotion() ?? false;
  const [confirmClear, setConfirmClear] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmClear(false);
      setLoggingOut(false);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const handleClear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    onClearHistory();
    setConfirmClear(false);
  };

  const handleLogoutClick = async () => {
    setLoggingOut(true);
    try {
      await onLogout();
      onClose();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Workspace settings"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 print:hidden"
        >
          <motion.button
            type="button"
            aria-label="Close settings"
            onClick={onClose}
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="absolute inset-0 bg-[#0F1115]/35 backdrop-blur-[3px] cursor-pointer"
          />

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[420px] rounded-[22px] border border-[#0F1115]/[0.09] bg-white p-6 shadow-[0_28px_72px_-24px_rgba(15,17,21,0.28)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#246BFD]">
                  Preferences
                </p>
                <h2 className="mt-1 font-display text-[20px] font-semibold tracking-[-0.02em] text-[#0F1115]">
                  Settings
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings dialog"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F1115] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Account summary */}
            <div className="mt-4 flex items-center justify-between gap-3 rounded-[14px] border border-[#0F1115]/[0.07] bg-[#F8FAFC] px-3.5 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-semibold text-[#0F1115]">{displayName}</p>
                <p className="truncate text-[12px] text-[#64748B]">{email}</p>
              </div>
              {isDemo && (
                <span className="shrink-0 rounded-full border border-[#246BFD]/20 bg-[#EFF6FF] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#246BFD]">
                  Demo
                </span>
              )}
            </div>

            {/* Default language */}
            <div className="mt-5">
              <p className="text-[12px] font-semibold text-[#0F1115]">Default language</p>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {SETTINGS_LANGUAGE_OPTIONS.map((opt) => {
                  const active = preferences.defaultLanguage === opt.code;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        onUpdatePreferences({
                          defaultLanguage: opt.code as StudyLanguageCode,
                        })
                      }
                      className={`rounded-[12px] border px-3 py-2 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#246BFD] bg-[#EFF6FF]/80 text-[#0F1115]'
                          : 'border-[#0F1115]/[0.08] bg-white text-[#475569] hover:border-[#0F1115]/20'
                      }`}
                    >
                      <span className="block text-[13px] font-semibold">{opt.label}</span>
                      <span className="block text-[11px] text-[#64748B]">{opt.hint}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Default mark weight */}
            <div className="mt-5">
              <p className="text-[12px] font-semibold text-[#0F1115]">Default mark weight</p>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {MARK_WEIGHTS.map((w) => {
                  const active = preferences.defaultMarkWeight === w.value;
                  return (
                    <button
                      key={w.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        onUpdatePreferences({ defaultMarkWeight: w.value as MarkWeight })
                      }
                      className={`rounded-[12px] border px-3 py-2 text-center transition-all cursor-pointer ${
                        active
                          ? 'border-[#246BFD] bg-[#246BFD] text-white'
                          : 'border-[#0F1115]/[0.08] bg-white text-[#334155] hover:border-[#0F1115]/20'
                      }`}
                    >
                      <span className="font-mono text-[13px] font-semibold tabular-nums">
                        {w.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* History & logout */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#0F1115]/[0.07] pt-4">
              <button
                type="button"
                disabled={savedCount === 0}
                onClick={handleClear}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[12.5px] font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  confirmClear
                    ? 'border-rose-300 bg-rose-50 text-rose-700'
                    : 'border-[#0F1115]/[0.1] bg-white text-[#475569] hover:border-rose-200 hover:text-rose-700'
                }`}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{confirmClear ? 'Confirm clear' : 'Clear history'}</span>
              </button>

              <button
                type="button"
                disabled={loggingOut}
                onClick={handleLogoutClick}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#0F1115] px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-rose-600 disabled:opacity-50 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Log out</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
