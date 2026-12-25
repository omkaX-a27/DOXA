import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUp,
  Check,
  Copy,
  FileText,
  HelpCircle,
  Loader2,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Printer,
  Settings,
  SquarePen,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import {
  MARK_WEIGHTS,
  STUDY_LANGUAGE_OPTIONS,
  SYLLABUS_CHIPS,
  type AppTheme,
  type AttachedFile,
  type AttachedPhoto,
  type MarkWeight,
  type QuizQuestion,
  type StudyLanguageCode,
  type SyllabusChip,
  type WorkflowMode,
} from '../data/doxaData';
import { AttachmentMenu } from './AttachmentMenu';
import { WorkflowOutput, type WorkflowRun } from './WorkflowOutput';

const SUPPORT_EMAIL = 'omkar.dutta050@gmail.com';

export interface GreetingTurn {
  userText: string;
  replyText: string;
}

interface WorkspaceShellProps {
  theme: AppTheme;
  onThemeChange: (next: AppTheme) => void;
  displayName: string;
  email: string;
  photoURL?: string | null;
  isDemo: boolean;
  prompt: string;
  onPromptChange: (value: string) => void;
  activeWorkflow: WorkflowMode;
  onWorkflowChange: (mode: WorkflowMode) => void;
  markWeight: MarkWeight;
  onMarkWeightChange: (weight: MarkWeight) => void;
  studyLanguage: StudyLanguageCode;
  onStudyLanguageChange: (code: StudyLanguageCode) => void;
  onSelectSyllabusChip: (chip: SyllabusChip) => void;
  greetingTurn: GreetingTurn | null;
  onSelectGreetingAction: (
    workflow: WorkflowMode,
    starterPrompt: string,
    weight?: MarkWeight
  ) => void;
  attachedPhoto: AttachedPhoto | null;
  onPhotoSelect: (file: File) => void;
  onPhotoRemove: () => void;
  photoError: string | null;
  visionAvailable: boolean;
  photoFallbackOpen: boolean;
  onTogglePhotoFallback: (open: boolean) => void;
  attachedFile: AttachedFile | null;
  onFileSelect: (file: File) => void;
  onFileRemove: () => void;
  fileError: string | null;
  recentRuns: WorkflowRun[];
  activeRunId: string | null;
  onSelectRun: (run: WorkflowRun) => void;
  onDeleteRun: (id: string) => void;
  onNewChat: () => void;
  onOpenShelf: () => void;
  onLogout: () => Promise<void>;
  onSubmit: () => void;
  submittedPrompt: string;
  submittedLangLabel: string;
  submittedWorkflowLabel: string;
  submittedMarkWeight?: MarkWeight;
  submittedSourcePhotoName?: string;
  submittedSourceFileName?: string;
  output: string;
  isLoading: boolean;
  error: string | null;
  quizOpen: boolean;
  quizQuestions: QuizQuestion[];
  quizAnswers: Record<string, number>;
  quizLanguageLabel: string;
  quizLoading: boolean;
  quizError: string | null;
  quizSaved: boolean;
  onToggleQuiz: () => void;
  onSelectQuizAnswer: (questionId: string, optionIndex: number) => void;
  onRetryQuiz: () => void;
  onSaveQuizSummary: () => void;
  onCloseQuiz: () => void;
  onRetry: () => void;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
}

const MODE_OPTIONS: { mode: WorkflowMode; label: string }[] = [
  { mode: 'study-guide', label: 'Study' },
  { mode: 'translate', label: 'Translate' },
  { mode: 'general', label: 'Guided' },
];

const GREETING_ACTIONS: {
  id: string;
  label: string;
  workflow: WorkflowMode;
  weight?: MarkWeight;
  prompt: string;
}[] = [
  {
    id: 'revision-sheet',
    label: 'Revision Sheet',
    workflow: 'study-guide',
    weight: '3M',
    prompt:
      'Create a concise high-yield revision sheet for Class 10 board exams covering the lens formula, quadratic discriminant, and photosynthesis.',
  },
  {
    id: 'concept-formula',
    label: 'Concept / Formula',
    workflow: 'study-guide',
    weight: '2M',
    prompt:
      'Explain the lens formula (1/f = 1/v − 1/u) and sign convention for convex lenses with crisp key terms.',
  },
  {
    id: 'exam-qa',
    label: 'Exam Q&A',
    workflow: 'study-guide',
    weight: '5M',
    prompt:
      'Write a 5-mark board-exam answer on the causes, features, and historical impact of the Swadeshi Movement in Bengal.',
  },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getLangPillLabel(code: StudyLanguageCode): string {
  if (code === 'en') return 'EN';
  if (code === 'bn') return 'বাংলা';
  if (code === 'bilingual') return 'BN+EN';
  return 'Auto';
}

export function WorkspaceShell({
  theme,
  onThemeChange,
  displayName,
  email,
  photoURL,
  isDemo,
  prompt,
  onPromptChange,
  activeWorkflow,
  onWorkflowChange,
  markWeight,
  onMarkWeightChange,
  studyLanguage,
  onStudyLanguageChange,
  onSelectSyllabusChip,
  greetingTurn,
  onSelectGreetingAction,
  attachedPhoto,
  onPhotoSelect,
  onPhotoRemove,
  photoError,
  visionAvailable,
  photoFallbackOpen,
  onTogglePhotoFallback,
  attachedFile,
  onFileSelect,
  onFileRemove,
  fileError,
  recentRuns,
  activeRunId,
  onSelectRun,
  onDeleteRun,
  onNewChat,
  onOpenShelf,
  onLogout,
  onSubmit,
  submittedPrompt,
  submittedLangLabel,
  submittedWorkflowLabel,
  submittedMarkWeight,
  submittedSourcePhotoName,
  submittedSourceFileName,
  output,
  isLoading,
  error,
  quizOpen,
  quizQuestions,
  quizAnswers,
  quizLanguageLabel,
  quizLoading,
  quizError,
  quizSaved,
  onToggleQuiz,
  onSelectQuizAnswer,
  onRetryQuiz,
  onSaveQuizSummary,
  onCloseQuiz,
  onRetry,
  textareaRef,
}: WorkspaceShellProps) {
  const prefersReduced = useReducedMotion() ?? false;
  const isNight = theme === 'night';
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [settingsPopoverOpen, setSettingsPopoverOpen] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement | null>(null);
  const desktopPopoverRef = useRef<HTMLDivElement | null>(null);
  const mobilePopoverRef = useRef<HTMLDivElement | null>(null);

  const hasContent = Boolean(output || isLoading || error);
  const hasConversation = hasContent || Boolean(greetingTurn);
  const canSubmit = Boolean(
    prompt.trim() ||
      (attachedPhoto && visionAvailable && !photoFallbackOpen) ||
      (attachedFile && attachedFile.kind !== 'docx')
  );
  const isAnalyzingImage = Boolean(isLoading && submittedSourcePhotoName && !output);

  const userInitial = (displayName || email || 'D').trim().charAt(0).toUpperCase();

  // Close settings popover on Escape or outside click
  useEffect(() => {
    if (!settingsPopoverOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSettingsPopoverOpen(false);
    };
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inDesktop = desktopPopoverRef.current?.contains(target);
      const inMobile = mobilePopoverRef.current?.contains(target);
      if (!inDesktop && !inMobile) {
        setSettingsPopoverOpen(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleOutside);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, [settingsPopoverOpen]);

  // Auto-grow textarea softly up to 160px
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [prompt, textareaRef]);

  // Smooth auto-scroll on new messages or output
  useEffect(() => {
    if (!hasConversation) return;
    const container = scrollAreaRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  }, [isLoading, output.length > 0, quizOpen, greetingTurn, hasConversation, prefersReduced]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (canSubmit && !isLoading) onSubmit();
    }
  };

  const handleCopySupportEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      setEmailCopied(false);
    }
  };

  const contextLabel = isAnalyzingImage
    ? 'Analyzing image (CV)...'
    : `Ready · ${activeWorkflow === 'study-guide' ? markWeight : 'Guided'} · ${getLangPillLabel(studyLanguage)}`;

  const sidebarSurface = isNight
    ? 'bg-[#0A0A0A] text-[#F4F4F5]'
    : 'bg-[#F8FAFC] text-[#0F1115]';

  const borderSubtle = isNight ? 'border-white/[0.1]' : 'border-[#0F1115]/[0.07]';
  const mutedText = isNight ? 'text-[#A1A1AA]' : 'text-[#64748B]';

  const renderSettingsPopover = () => (
    <AnimatePresence>
      {settingsPopoverOpen && (
        <motion.div
          role="menu"
          aria-label="Settings"
          initial={prefersReduced ? false : { opacity: 0, y: 6, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: 4, scale: 0.97 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className={`absolute bottom-full left-0 right-0 z-50 mb-2 overflow-hidden rounded-[16px] border p-1.5 backdrop-blur-xl ${
            isNight
              ? 'border-white/[0.14] bg-[#0A0A0A]/96 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.9)]'
              : 'border-[#0F1115]/[0.1] bg-white/98 shadow-[0_18px_46px_-14px_rgba(15,17,21,0.22)]'
          }`}
        >
          {/* Item 1: Theme (Day / Night) */}
          <div className="flex items-center justify-between gap-2 rounded-[11px] px-2.5 py-2">
            <span
              className={`inline-flex items-center gap-2 text-[13px] font-medium ${
                isNight ? 'text-white' : 'text-[#0F1115]'
              }`}
            >
              {isNight ? (
                <Moon className="h-3.5 w-3.5 text-[#60A5FA]" strokeWidth={2} />
              ) : (
                <Sun className="h-3.5 w-3.5 text-[#246BFD]" strokeWidth={2} />
              )}
              <span>Theme</span>
            </span>

            <div
              role="group"
              aria-label="Select theme"
              className={`inline-flex items-center rounded-full border p-0.5 ${
                isNight
                  ? 'border-white/[0.12] bg-[#141414]'
                  : 'border-[#0F1115]/[0.08] bg-[#F1F5F9]'
              }`}
            >
              <button
                type="button"
                aria-pressed={!isNight}
                onClick={() => onThemeChange('day')}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
                  !isNight
                    ? 'bg-white text-[#0F1115] shadow-[0_1px_2px_rgba(15,17,21,0.12)]'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                Day
              </button>
              <button
                type="button"
                aria-pressed={isNight}
                onClick={() => onThemeChange('night')}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
                  isNight
                    ? 'bg-[#246BFD] text-white'
                    : 'text-[#475569] hover:text-[#0F1115]'
                }`}
              >
                Night
              </button>
            </div>
          </div>

          <div className={`my-1 h-px ${isNight ? 'bg-white/[0.08]' : 'bg-[#0F1115]/[0.06]'}`} />

          {/* Item 2: Help (mailto + 1-click Copy email fallback) */}
          <div className="flex items-center justify-between gap-1.5 rounded-[11px] px-2.5 py-2">
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              role="menuitem"
              className={`inline-flex min-w-0 flex-1 items-center gap-2 text-[13px] font-medium transition-colors ${
                isNight
                  ? 'text-white hover:text-[#93C5FD]'
                  : 'text-[#0F1115] hover:text-[#246BFD]'
              }`}
            >
              <HelpCircle
                className={`h-3.5 w-3.5 shrink-0 ${isNight ? 'text-[#A1A1AA]' : 'text-[#64748B]'}`}
                strokeWidth={2}
              />
              <span className="truncate">Help</span>
            </a>

            <button
              type="button"
              onClick={handleCopySupportEmail}
              title={`Copy ${SUPPORT_EMAIL}`}
              className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-[10.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                emailCopied
                  ? isNight
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                    : 'border-emerald-500/35 bg-emerald-50 text-emerald-800'
                  : isNight
                    ? 'border-white/[0.14] bg-[#141414] text-[#E4E4E7] hover:border-white/30 hover:text-white'
                    : 'border-[#0F1115]/[0.1] bg-[#F8FAFC] text-[#475569] hover:border-[#246BFD]/40 hover:text-[#246BFD]'
              }`}
            >
              {emailCopied ? (
                <>
                  <Check className="h-3 w-3" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copy email</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  const renderSidebarContent = (isMobile: boolean) => (
    <div className={`flex h-full flex-col ${sidebarSurface}`}>
      {/* Top: Brand + collapse + New Chat */}
      <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-3">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            if (isMobile) setMobileDrawerOpen(false);
          }}
          className={`font-display text-[15px] font-bold tracking-[-0.025em] cursor-pointer whitespace-nowrap ${
            isNight ? 'text-white' : 'text-[#0F1115]'
          }`}
        >
          D0XA<sup className={`ml-0.5 text-[8.5px] font-semibold ${mutedText}`}>™</sup>
        </button>

        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            aria-label="Close sidebar"
            className={`flex h-8 w-8 items-center justify-center rounded-full cursor-pointer ${
              isNight
                ? 'text-[#A1A1AA] hover:bg-white/[0.08] hover:text-white'
                : 'text-[#64748B] hover:bg-[#0F1115]/[0.06] hover:text-[#0F1115]'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Collapse sidebar"
            className={`flex h-8 w-8 items-center justify-center rounded-full cursor-pointer ${
              isNight
                ? 'text-[#A1A1AA] hover:bg-white/[0.08] hover:text-white'
                : 'text-[#64748B] hover:bg-[#0F1115]/[0.06] hover:text-[#0F1115]'
            }`}
          >
            <PanelLeftClose className="h-4 w-4" strokeWidth={1.9} />
          </button>
        )}
      </div>

      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            if (isMobile) setMobileDrawerOpen(false);
          }}
          className={`flex h-10 w-full items-center gap-2.5 rounded-full border px-3.5 text-[13px] font-semibold transition-colors cursor-pointer ${
            isNight
              ? 'border-white/[0.12] bg-[#141414] text-white hover:border-[#246BFD]/60 hover:text-[#93C5FD]'
              : 'border-[#0F1115]/[0.09] bg-white text-[#0F1115] shadow-[0_1px_2px_rgba(15,17,21,0.04)] hover:border-[#246BFD]/40 hover:text-[#246BFD]'
          }`}
        >
          <SquarePen className="h-4 w-4 text-[#246BFD]" strokeWidth={2} />
          <span>New Chat</span>
        </button>
      </div>

      {/* Middle: All Chats */}
      <div className="flex-1 overflow-y-auto px-3 py-1">
        <p className={`px-2 pb-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] ${isNight ? 'text-[#71717A]' : 'text-[#94A3B8]'}`}>
          All Chats
        </p>

        {recentRuns.length === 0 ? (
          <p className={`px-2 py-3 text-[12.5px] leading-[1.5] ${mutedText}`}>
            Your saved study sheets and chats will appear here.
          </p>
        ) : (
          <div className="space-y-0.5">
            {recentRuns.map((run) => {
              const active = run.id === activeRunId;
              return (
                <div
                  key={run.id}
                  className={`group flex items-center gap-1 rounded-[12px] px-2.5 py-2 transition-colors ${
                    active
                      ? isNight
                        ? 'bg-[#246BFD]/20 text-[#93C5FD]'
                        : 'bg-[#EFF6FF] text-[#1E3A8A]'
                      : isNight
                        ? 'text-[#E4E4E7] hover:bg-white/[0.06]'
                        : 'text-[#334155] hover:bg-[#0F1115]/[0.045]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectRun(run);
                      if (isMobile) setMobileDrawerOpen(false);
                    }}
                    className="min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <span className="block truncate text-[13px] font-medium leading-snug">
                      {run.title || run.workflowLabel}
                    </span>
                    <span className={`mt-0.5 block truncate text-[10.5px] ${mutedText}`}>
                      {run.markWeight ? `${run.markWeight} · ` : ''}
                      {run.languageLabel}
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${run.title || run.workflowLabel}`}
                    onClick={() => onDeleteRun(run.id)}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full opacity-70 transition-opacity hover:text-rose-500 group-hover:opacity-100 cursor-pointer sm:opacity-0 ${
                      isNight
                        ? 'text-[#71717A] hover:bg-rose-500/15'
                        : 'text-[#94A3B8] hover:bg-rose-50'
                    }`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom-left: Account row + Minimal 2-item Settings Popover */}
      <div className={`border-t p-3 ${borderSubtle}`}>
        <div
          ref={isMobile ? mobilePopoverRef : desktopPopoverRef}
          className="relative"
        >
          {renderSettingsPopover()}

          <div className="flex items-center justify-between gap-2 rounded-[14px] px-1.5 py-1.5">
            <div className="flex min-w-0 items-center gap-2.5">
              {photoURL ? (
                <img
                  src={photoURL}
                  alt=""
                  className="h-8 w-8 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#246BFD] font-display text-[12.5px] font-semibold text-white">
                  {userInitial}
                </span>
              )}
              <div className="min-w-0">
                <p
                  className={`truncate text-[13px] font-semibold ${
                    isNight ? 'text-white' : 'text-[#0F1115]'
                  }`}
                >
                  {displayName}
                  {isDemo && (
                    <span
                      className={`ml-1.5 rounded-full px-1.5 py-[1px] text-[9.5px] font-semibold ${
                        isNight
                          ? 'bg-[#246BFD]/25 text-[#93C5FD]'
                          : 'bg-[#EFF6FF] text-[#246BFD]'
                      }`}
                    >
                      Demo
                    </span>
                  )}
                </p>
                <p className={`truncate text-[11px] ${mutedText}`}>{email}</p>
              </div>
            </div>
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={settingsPopoverOpen}
              onClick={() => setSettingsPopoverOpen((prev) => !prev)}
              aria-label="Settings"
              title="Settings"
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer ${
                settingsPopoverOpen
                  ? isNight
                    ? 'bg-white/[0.12] text-white'
                    : 'bg-[#0F1115]/[0.08] text-[#0F1115]'
                  : isNight
                    ? 'text-[#A1A1AA] hover:bg-white/[0.08] hover:text-white'
                    : 'text-[#64748B] hover:bg-[#0F1115]/[0.07] hover:text-[#0F1115]'
              }`}
            >
              <Settings className="h-4 w-4" strokeWidth={1.9} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div
      data-theme={theme}
      className={`flex h-[100dvh] overflow-hidden transition-colors duration-200 print:block print:h-auto print:overflow-visible print:bg-white print:text-[#0F1115] ${
        isNight ? 'bg-[#000000] text-[#F4F4F5]' : 'bg-white text-[#0F1115]'
      }`}
    >
      {/* Desktop collapsible sidebar */}
      <aside
        className={`hidden shrink-0 border-r transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] lg:block print:hidden ${borderSubtle} ${
          sidebarOpen ? 'w-[264px]' : 'w-0 overflow-hidden border-r-0'
        }`}
      >
        <div className="h-full w-[264px]">{renderSidebarContent(false)}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden print:hidden">
            <motion.button
              type="button"
              aria-label="Close sidebar overlay"
              onClick={() => setMobileDrawerOpen(false)}
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="absolute inset-0 bg-black/50 backdrop-blur-[2px] cursor-pointer"
            />
            <motion.aside
              initial={prefersReduced ? false : { x: -272 }}
              animate={{ x: 0 }}
              exit={prefersReduced ? undefined : { x: -272 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={`relative z-10 h-full w-[268px] max-w-[82vw] border-r shadow-2xl ${borderSubtle}`}
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main area */}
      <div
        className={`flex min-w-0 flex-1 flex-col print:block ${
          isNight ? 'bg-[#000000]' : 'bg-white'
        }`}
      >
        {/* Minimal top bar */}
        <header
          className={`flex h-14 shrink-0 items-center justify-between gap-3 border-b px-4 backdrop-blur-md sm:px-5 print:hidden ${borderSubtle} ${
            isNight ? 'bg-[#000000]/92' : 'bg-white/95'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open sidebar"
              className={`flex h-9 w-9 items-center justify-center rounded-full lg:hidden cursor-pointer ${
                isNight
                  ? 'text-[#E4E4E7] hover:bg-white/[0.08]'
                  : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F1115]'
              }`}
            >
              <Menu className="h-4 w-4" />
            </button>
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Expand sidebar"
                className={`hidden h-9 w-9 items-center justify-center rounded-full lg:flex cursor-pointer ${
                  isNight
                    ? 'text-[#E4E4E7] hover:bg-white/[0.08]'
                    : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F1115]'
                }`}
              >
                <PanelLeftOpen className="h-4 w-4" strokeWidth={1.9} />
              </button>
            )}
            <span
              className={`truncate font-display text-[14px] font-semibold tracking-[-0.015em] ${
                isNight ? 'text-white' : 'text-[#0F1115]'
              }`}
            >
              {hasContent && submittedPrompt
                ? submittedPrompt.split('\n')[0]
                : greetingTurn
                  ? 'D0XA Study Studio'
                  : 'D0XA Study Studio'}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {output && (
              <button
                type="button"
                onClick={() => window.print()}
                className={`hidden h-8 items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium sm:inline-flex cursor-pointer whitespace-nowrap ${
                  isNight
                    ? 'border-white/[0.14] bg-[#0A0A0A] text-[#E4E4E7] hover:border-[#246BFD]/60 hover:text-[#93C5FD]'
                    : 'border-[#0F1115]/[0.1] bg-white text-[#334155] hover:border-[#246BFD]/40 hover:text-[#246BFD]'
                }`}
              >
                <Printer className="h-3.5 w-3.5 text-[#246BFD]" />
                <span>Save PDF</span>
              </button>
            )}
            <button
              type="button"
              onClick={onNewChat}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium cursor-pointer whitespace-nowrap ${
                isNight
                  ? 'border-white/[0.14] bg-[#0A0A0A] text-white hover:border-[#246BFD]/60 hover:text-[#93C5FD]'
                  : 'border-[#0F1115]/[0.1] bg-[#F8FAFC] text-[#0F1115] hover:border-[#246BFD]/40 hover:text-[#246BFD]'
              }`}
            >
              <SquarePen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              aria-label="Log out"
              title="Log out"
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                isNight
                  ? 'border-white/[0.14] bg-[#0A0A0A] text-[#A1A1AA] hover:border-rose-500/50 hover:text-rose-400'
                  : 'border-[#0F1115]/[0.1] bg-white text-[#64748B] hover:border-rose-200 hover:text-rose-600'
              }`}
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>
        </header>

        {/* Scrollable conversation / revision canvas */}
        <div
          ref={scrollAreaRef}
          className="flex-1 overflow-y-auto print:overflow-visible"
        >
          <div className="mx-auto w-full max-w-[780px] px-4 py-6 sm:px-6 sm:py-8 print:max-w-none print:p-0">
            {!hasConversation ? (
              <div className="flex min-h-[48dvh] flex-col items-center justify-center text-center print:hidden">
                <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#246BFD]">
                  {displayName.split(' ')[0]}’s Workspace
                </p>
                <h1
                  className={`mt-2.5 max-w-[18ch] font-serif text-[clamp(2rem,4vw,2.9rem)] font-normal tracking-[-0.02em] leading-[1.12] text-balance ${
                    isNight ? 'text-white' : 'text-[#0F1115]'
                  }`}
                >
                  What are we revising today?
                </h1>
                <p className={`mt-3 max-w-[46ch] text-[14.5px] leading-[1.6] ${mutedText}`}>
                  Ask in English, বাংলা, or Hindi — or tap + below to upload a PDF, notes file, or textbook photo.
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
                  {SYLLABUS_CHIPS.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => onSelectSyllabusChip(chip)}
                      className={`rounded-full border px-4 py-2 text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        isNight
                          ? 'border-white/[0.12] bg-[#0A0A0A] text-[#F4F4F5] hover:border-[#246BFD]/60 hover:bg-[#246BFD]/15 hover:text-[#93C5FD]'
                          : 'border-[#0F1115]/[0.09] bg-[#F8FAFC] text-[#334155] hover:border-[#246BFD]/40 hover:bg-[#EFF6FF] hover:text-[#1E3A8A]'
                      }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Conversational greeting turn (right-aligned user bubble + calm reply + quick-start chips) */}
                {greetingTurn && !hasContent && (
                  <div className="space-y-5 pt-2 sm:pt-4">
                    <motion.div
                      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="flex justify-end"
                    >
                      <div
                        className={`max-w-[82%] rounded-[20px] rounded-br-[6px] px-4 py-2.5 text-[14.5px] leading-[1.5] ${
                          isNight
                            ? 'bg-[#246BFD] text-white'
                            : 'bg-[#0F1115] text-white'
                        }`}
                      >
                        {greetingTurn.userText}
                      </div>
                    </motion.div>

                    <motion.div
                      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.24, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                      className="flex flex-col items-start gap-3.5"
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-display text-[11px] font-bold ${
                            isNight
                              ? 'bg-[#141414] text-[#60A5FA] ring-1 ring-white/[0.12]'
                              : 'bg-[#EFF6FF] text-[#246BFD]'
                          }`}
                        >
                          D
                        </span>
                        <div className="space-y-3">
                          <p
                            className={`text-[15.5px] leading-[1.6] ${
                              isNight ? 'text-[#F4F4F5]' : 'text-[#0F1115]'
                            }`}
                          >
                            {greetingTurn.replyText}
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            {GREETING_ACTIONS.map((action) => (
                              <button
                                key={action.id}
                                type="button"
                                onClick={() =>
                                  onSelectGreetingAction(
                                    action.workflow,
                                    action.prompt,
                                    action.weight
                                  )
                                }
                                className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                  isNight
                                    ? 'border-white/[0.14] bg-[#0A0A0A] text-[#F4F4F5] hover:border-[#246BFD]/60 hover:bg-[#246BFD]/18 hover:text-[#93C5FD]'
                                    : 'border-[#0F1115]/[0.1] bg-[#F8FAFC] text-[#0F1115] hover:border-[#246BFD]/45 hover:bg-[#EFF6FF] hover:text-[#1E3A8A]'
                                }`}
                              >
                                {action.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                )}

                {hasContent && (
                  <WorkflowOutput
                    compact
                    theme={theme}
                    currentPrompt={submittedPrompt}
                    languageLabel={submittedLangLabel}
                    workflowLabel={submittedWorkflowLabel}
                    markWeight={submittedMarkWeight}
                    sourcePhotoName={submittedSourcePhotoName}
                    sourceFileName={submittedSourceFileName}
                    output={output}
                    isLoading={isLoading}
                    error={error}
                    recentRuns={recentRuns}
                    quizOpen={quizOpen}
                    quizQuestions={quizQuestions}
                    quizAnswers={quizAnswers}
                    quizLanguageLabel={quizLanguageLabel}
                    quizLoading={quizLoading}
                    quizError={quizError}
                    quizSaved={quizSaved}
                    onToggleQuiz={onToggleQuiz}
                    onSelectQuizAnswer={onSelectQuizAnswer}
                    onRetryQuiz={onRetryQuiz}
                    onSaveQuizSummary={onSaveQuizSummary}
                    onCloseQuiz={() => onCloseQuiz()}
                    onSelectRecent={onSelectRun}
                    onOpenShelf={onOpenShelf}
                    onRetry={onRetry}
                    onClear={onNewChat}
                  />
                )}
              </div>
            )}
          </div>
        </div>

        {/* Pinned bottom command composer */}
        <div
          className={`shrink-0 border-t px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:px-6 print:hidden ${borderSubtle} ${
            isNight ? 'bg-[#000000]/95' : 'bg-white/95'
          }`}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (canSubmit && !isLoading) onSubmit();
            }}
            className={`mx-auto w-full max-w-[780px] overflow-visible rounded-[22px] border p-3 transition-colors focus-within:border-[#246BFD] focus-within:ring-2 focus-within:ring-[#246BFD]/15 ${
              isNight
                ? 'border-white/[0.14] bg-[#0A0A0A] shadow-[0_8px_32px_-16px_rgba(0,0,0,0.9)]'
                : 'border-[#0F1115]/[0.11] bg-white shadow-[0_8px_30px_-16px_rgba(15,17,21,0.18)]'
            }`}
          >
            {/* Active attachments preview */}
            {(photoError || fileError) && (
              <p
                role="alert"
                className={`mb-2 rounded-[10px] border px-3 py-1.5 text-[12px] ${
                  isNight
                    ? 'border-rose-500/40 bg-rose-500/15 text-rose-200'
                    : 'border-rose-200 bg-rose-50 text-rose-800'
                }`}
              >
                {photoError || fileError}
              </p>
            )}

            {(attachedPhoto || attachedFile) && (
              <div className="mb-2.5 flex flex-wrap items-center gap-2">
                {attachedPhoto && (
                  <div
                    className={`inline-flex max-w-full items-center gap-2 rounded-[12px] border p-1.5 pr-2 ${
                      isNight
                        ? 'border-white/[0.12] bg-[#141414]'
                        : 'border-[#0F1115]/[0.08] bg-[#F8FAFC]'
                    }`}
                  >
                    <img
                      src={attachedPhoto.previewUrl}
                      alt={attachedPhoto.name}
                      className="h-9 w-9 shrink-0 rounded-[7px] object-cover"
                    />
                    <div className="min-w-0">
                      <p className={`max-w-[160px] truncate text-[12px] font-medium ${isNight ? 'text-white' : 'text-[#0F1115]'}`}>
                        {attachedPhoto.name}
                      </p>
                      <p className={`text-[10.5px] tabular-nums ${mutedText}`}>
                        {formatBytes(attachedPhoto.sizeBytes)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onPhotoRemove}
                      aria-label="Remove image"
                      className={`flex h-6 w-6 items-center justify-center rounded-full cursor-pointer ${
                        isNight
                          ? 'text-[#A1A1AA] hover:bg-rose-500/20 hover:text-rose-300'
                          : 'text-[#64748B] hover:bg-rose-50 hover:text-rose-600'
                      }`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {attachedFile && (
                  <div
                    className={`inline-flex max-w-full items-center gap-2 rounded-[12px] border px-2.5 py-2 ${
                      isNight
                        ? 'border-white/[0.12] bg-[#141414]'
                        : 'border-[#0F1115]/[0.08] bg-[#F8FAFC]'
                    }`}
                  >
                    <FileText className="h-4 w-4 shrink-0 text-[#246BFD]" />
                    <div className="min-w-0">
                      <p className={`max-w-[180px] truncate text-[12px] font-medium ${isNight ? 'text-white' : 'text-[#0F1115]'}`}>
                        {attachedFile.name}
                      </p>
                      <p className={`text-[10.5px] uppercase tabular-nums ${mutedText}`}>
                        {attachedFile.kind} · {formatBytes(attachedFile.sizeBytes)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onFileRemove}
                      aria-label="Remove file"
                      className={`flex h-6 w-6 items-center justify-center rounded-full cursor-pointer ${
                        isNight
                          ? 'text-[#A1A1AA] hover:bg-rose-500/20 hover:text-rose-300'
                          : 'text-[#64748B] hover:bg-rose-50 hover:text-rose-600'
                      }`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Honest fallback hints for offline CV or .docx */}
            {attachedPhoto && (!visionAvailable || photoFallbackOpen) && (
              <div
                className={`mb-2.5 rounded-[10px] border px-3 py-2 text-[11.5px] leading-[1.45] ${
                  isNight
                    ? 'border-amber-500/35 bg-amber-500/15 text-amber-100'
                    : 'border-amber-200/80 bg-amber-50/75 text-amber-950'
                }`}
              >
                Direct photo reading is in fallback mode. Paste the visible lines below and send.
                {visionAvailable && (
                  <button
                    type="button"
                    onClick={() => onTogglePhotoFallback(false)}
                    className="ml-2 font-medium text-[#60A5FA] underline-offset-2 hover:underline cursor-pointer"
                  >
                    Retry CV
                  </button>
                )}
              </div>
            )}
            {attachedFile?.kind === 'docx' && (
              <div
                className={`mb-2.5 rounded-[10px] border px-3 py-2 text-[11.5px] leading-[1.45] ${
                  isNight
                    ? 'border-amber-500/35 bg-amber-500/15 text-amber-100'
                    : 'border-amber-200/80 bg-amber-50/75 text-amber-950'
                }`}
              >
                DOCX files cannot be parsed directly in the browser. Paste the key paragraphs below, or upload a PDF or TXT version.
              </div>
            )}

            {/* Textarea */}
            <textarea
              ref={textareaRef}
              rows={1}
              value={prompt}
              onChange={(e) => onPromptChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask D0XA anything in your language..."
              className={`max-h-[160px] min-h-[38px] w-full resize-none bg-transparent px-1 text-[14.5px] leading-[1.5] focus:outline-none ${
                isNight
                  ? 'text-white placeholder:text-[#71717A]'
                  : 'text-[#0F1115] placeholder:text-[#94A3B8]'
              }`}
            />

            {/* Controls row: + attachment menu, compact mode/mark/lang, context pill, Send */}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <AttachmentMenu
                  size="sm"
                  theme={theme}
                  disabled={isLoading}
                  onSelectFile={onFileSelect}
                  onSelectImage={onPhotoSelect}
                />

                <div
                  role="group"
                  aria-label="Workflow mode"
                  className={`hidden sm:inline-flex items-center rounded-full border p-0.5 ${
                    isNight
                      ? 'border-white/[0.1] bg-[#141414]'
                      : 'border-[#0F1115]/[0.08] bg-[#F8FAFC]'
                  }`}
                >
                  {MODE_OPTIONS.map((opt) => {
                    const isSelected =
                      activeWorkflow === opt.mode ||
                      (opt.mode === 'general' &&
                        activeWorkflow !== 'study-guide' &&
                        activeWorkflow !== 'translate');
                    return (
                      <button
                        key={opt.mode}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onWorkflowChange(opt.mode)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                          isSelected
                            ? isNight
                              ? 'bg-white/[0.16] text-white'
                              : 'bg-white text-[#0F1115] shadow-[0_1px_2px_rgba(15,17,21,0.08)]'
                            : isNight
                              ? 'text-[#A1A1AA] hover:text-white'
                              : 'text-[#64748B] hover:text-[#0F1115]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <div
                  role="group"
                  aria-label="Answer mark weight"
                  className={`inline-flex items-center rounded-full border p-0.5 ${
                    isNight
                      ? 'border-white/[0.1] bg-[#141414]'
                      : 'border-[#0F1115]/[0.08] bg-[#F8FAFC]'
                  }`}
                >
                  {MARK_WEIGHTS.map((w) => {
                    const active = activeWorkflow === 'study-guide' && markWeight === w.value;
                    return (
                      <button
                        key={w.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          if (activeWorkflow !== 'study-guide') onWorkflowChange('study-guide');
                          onMarkWeightChange(w.value);
                        }}
                        className={`rounded-full px-2 py-1 font-mono text-[10.5px] font-semibold transition-all cursor-pointer whitespace-nowrap tabular-nums ${
                          active
                            ? 'bg-[#246BFD] text-white'
                            : isNight
                              ? 'text-[#A1A1AA] hover:text-white'
                              : 'text-[#475569] hover:text-[#0F1115]'
                        }`}
                      >
                        {w.label}
                      </button>
                    );
                  })}
                </div>

                <div
                  role="group"
                  aria-label="Output language"
                  className={`inline-flex items-center rounded-full border p-0.5 ${
                    isNight
                      ? 'border-white/[0.1] bg-[#141414]'
                      : 'border-[#0F1115]/[0.08] bg-[#F8FAFC]'
                  }`}
                >
                  {STUDY_LANGUAGE_OPTIONS.map((lang) => {
                    const active = studyLanguage === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onStudyLanguageChange(lang.code)}
                        className={`rounded-full px-2 py-1 text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                          active
                            ? isNight
                              ? 'bg-white/[0.16] text-white'
                              : 'bg-white text-[#0F1115] shadow-[0_1px_2px_rgba(15,17,21,0.08)]'
                            : isNight
                              ? 'text-[#A1A1AA] hover:text-white'
                              : 'text-[#64748B] hover:text-[#0F1115]'
                        }`}
                      >
                        {lang.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="ml-auto flex items-center gap-2">
                <span
                  className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10.5px] font-medium tabular-nums whitespace-nowrap ${
                    isAnalyzingImage
                      ? isNight
                        ? 'border-[#246BFD]/45 bg-[#246BFD]/20 text-[#93C5FD]'
                        : 'border-[#246BFD]/30 bg-[#EFF6FF] text-[#246BFD]'
                      : isNight
                        ? 'border-white/[0.1] bg-[#141414] text-[#A1A1AA]'
                        : 'border-[#0F1115]/[0.07] bg-[#F8FAFC] text-[#64748B]'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full bg-[#246BFD] ${isAnalyzingImage ? 'animate-pulse' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{contextLabel}</span>
                </span>

                <button
                  type="submit"
                  disabled={isLoading || !canSubmit}
                  aria-label="Send message"
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer ${
                    isNight
                      ? 'bg-white text-[#000000] hover:bg-[#246BFD] hover:text-white'
                      : 'bg-[#0F1115] text-white hover:bg-[#246BFD]'
                  }`}
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowUp className="h-4 w-4" strokeWidth={2.3} />
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
