import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bookmark, Trash2, X } from 'lucide-react';
import { MARK_WEIGHTS, type AppTheme } from '../data/doxaData';
import type { WorkflowRun } from './WorkflowOutput';

interface RevisionShelfProps {
  open: boolean;
  theme?: AppTheme;
  onClose: () => void;
  sheets: WorkflowRun[];
  onSelect: (run: WorkflowRun) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  try {
    return new Date(timestamp).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    });
  } catch {
    return '';
  }
}

export function RevisionShelf({
  open,
  theme = 'day',
  onClose,
  sheets,
  onSelect,
  onDelete,
  onClearAll,
}: RevisionShelfProps) {
  const prefersReduced = useReducedMotion() ?? false;
  const isNight = theme === 'night';
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmClear(false);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const handleClearClick = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    onClearAll();
    setConfirmClear(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end print:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Saved revision sheets"
        >
          {/* Frosted backdrop */}
          <motion.button
            type="button"
            aria-label="Close saved sheets"
            onClick={onClose}
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-[#0F1115]/28 backdrop-blur-[2px] cursor-pointer"
          />

          {/* Slide-over drawer */}
          <motion.aside
            initial={prefersReduced ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={prefersReduced ? undefined : { x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className={`relative z-10 flex h-full w-full max-w-[400px] flex-col border-l ${
              isNight
                ? 'border-white/[0.12] bg-[#0A0A0A] text-[#F4F4F5] shadow-[-24px_0_60px_-24px_rgba(0,0,0,0.85)]'
                : 'border-[#0F1115]/[0.08] bg-white shadow-[-24px_0_60px_-24px_rgba(15,17,21,0.18)]'
            }`}
          >
            {/* Header */}
            <div
              className={`flex items-center justify-between border-b px-5 py-4 ${
                isNight ? 'border-white/[0.1]' : 'border-[#0F1115]/[0.07]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full ${
                    isNight ? 'bg-[#246BFD]/20 text-[#60A5FA]' : 'bg-[#EFF6FF] text-[#246BFD]'
                  }`}
                >
                  <Bookmark className="h-4 w-4" strokeWidth={2} />
                </span>
                <div>
                  <h2
                    className={`font-display text-[15px] font-semibold tracking-[-0.015em] ${
                      isNight ? 'text-white' : 'text-[#0F1115]'
                    }`}
                  >
                    Revision Shelf
                  </h2>
                  <p className={`text-[12px] tabular-nums ${isNight ? 'text-[#A1A1AA]' : 'text-[#64748B]'}`}>
                    {sheets.length} of 10 saved locally
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer ${
                  isNight
                    ? 'text-[#A1A1AA] hover:bg-white/[0.08] hover:text-white'
                    : 'text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F1115]'
                }`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-4 py-4">
              {sheets.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-full border ${
                      isNight
                        ? 'border-white/[0.1] bg-[#141414] text-[#71717A]'
                        : 'border-[#0F1115]/[0.07] bg-[#F8FAFC] text-[#94A3B8]'
                    }`}
                  >
                    <Bookmark className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <p className={`mt-3.5 text-[14px] font-medium ${isNight ? 'text-white' : 'text-[#0F1115]'}`}>
                    No saved sheets yet
                  </p>
                  <p className={`mt-1 max-w-[26ch] text-[13px] leading-[1.55] ${isNight ? 'text-[#A1A1AA]' : 'text-[#64748B]'}`}>
                    Your last 10 generated study and workflow sheets are saved here automatically on this device.
                  </p>
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {sheets.map((sheet) => {
                    const markMeta = sheet.markWeight
                      ? MARK_WEIGHTS.find((m) => m.value === sheet.markWeight)
                      : undefined;
                    const displayTitle =
                      sheet.title?.trim() ||
                      sheet.prompt.split('\n')[0].trim() ||
                      sheet.workflowLabel;

                    return (
                      <li key={sheet.id}>
                        <div
                          className={`group flex items-start gap-2 rounded-[14px] border p-3.5 transition-colors ${
                            isNight
                              ? 'border-white/[0.1] bg-[#111111] hover:border-[#246BFD]/50 hover:bg-[#161A24]'
                              : 'border-[#0F1115]/[0.08] bg-white hover:border-[#246BFD]/35 hover:bg-[#F8FAFF]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              onSelect(sheet);
                              onClose();
                            }}
                            className="min-w-0 flex-1 text-left cursor-pointer"
                          >
                            <p
                              className={`truncate text-[13.5px] font-semibold tracking-[-0.01em] ${
                                isNight
                                  ? 'text-white group-hover:text-[#93C5FD]'
                                  : 'text-[#0F1115] group-hover:text-[#246BFD]'
                              }`}
                            >
                              {displayTitle}
                            </p>
                            <div className={`mt-2 flex flex-wrap items-center gap-1.5 text-[11px] ${isNight ? 'text-[#A1A1AA]' : 'text-[#64748B]'}`}>
                              <span className={`font-medium ${isNight ? 'text-[#E4E4E7]' : 'text-[#475569]'}`}>
                                {sheet.workflowLabel}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{sheet.languageLabel}</span>
                              {markMeta && (
                                <span className="rounded-full border border-[#246BFD]/20 bg-[#EFF6FF] px-2 py-[1px] font-mono text-[10px] font-medium text-[#246BFD] tabular-nums">
                                  {markMeta.label}
                                </span>
                              )}
                              {sheet.sourcePhotoName && (
                                <span className="rounded-full border border-[#0F1115]/[0.08] bg-[#F8FAFC] px-2 py-[1px] text-[10px] font-medium text-[#475569]">
                                  Photo
                                </span>
                              )}
                              {sheet.quizSummary && (
                                <span className="rounded-full border border-emerald-500/25 bg-emerald-50 px-2 py-[1px] font-mono text-[10px] font-medium text-emerald-800 tabular-nums">
                                  Quiz {sheet.quizSummary.score}/{sheet.quizSummary.total}
                                </span>
                              )}
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {formatRelativeTime(sheet.timestamp)}
                              </span>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => onDelete(sheet.id)}
                            aria-label={`Delete ${displayTitle}`}
                            className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer */}
            {sheets.length > 0 && (
              <div
                className={`flex items-center justify-between border-t px-5 py-3 ${
                  isNight
                    ? 'border-white/[0.1] bg-[#0A0A0A]'
                    : 'border-[#0F1115]/[0.07] bg-[#F8FAFC]/70'
                }`}
              >
                <span className={`text-[12px] ${isNight ? 'text-[#A1A1AA]' : 'text-[#64748B]'}`}>
                  Stored privately in browser
                </span>
                <div className="flex items-center gap-2">
                  {confirmClear && (
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className={`rounded-full px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                        isNight ? 'text-[#A1A1AA] hover:text-white' : 'text-[#64748B] hover:text-[#0F1115]'
                      }`}
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleClearClick}
                    className={`rounded-full border px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      confirmClear
                        ? 'border-red-600 bg-red-600 text-white hover:bg-red-700'
                        : isNight
                          ? 'border-white/[0.14] bg-[#141414] text-[#E4E4E7] hover:border-red-500/60 hover:text-red-400'
                          : 'border-[#0F1115]/[0.1] bg-white text-[#475569] hover:border-red-200 hover:text-red-600'
                    }`}
                  >
                    {confirmClear ? 'Confirm clear' : 'Clear all'}
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
