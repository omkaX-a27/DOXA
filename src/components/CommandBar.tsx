import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Bookmark, Camera, Command, FileText, Loader2, LogOut, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  CYCLING_PLACEHOLDERS,
  MARK_WEIGHTS,
  STUDY_LANGUAGE_OPTIONS,
  SYLLABUS_CHIPS,
  type AttachedFile,
  type AttachedPhoto,
  type AudienceQuickAction,
  type MarkWeight,
  type StudyLanguageCode,
  type SyllabusChip,
  type WorkflowMode,
} from '../data/doxaData';
import { AttachmentMenu } from './AttachmentMenu';

interface CommandBarProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  quickActions: AudienceQuickAction[];
  activeQuickId: string | null;
  onQuickAction: (action: AudienceQuickAction) => void;
  activeWorkflow: WorkflowMode;
  onWorkflowChange: (mode: WorkflowMode) => void;
  markWeight: MarkWeight;
  onMarkWeightChange: (weight: MarkWeight) => void;
  studyLanguage: StudyLanguageCode;
  onStudyLanguageChange: (code: StudyLanguageCode) => void;
  onSelectSyllabusChip: (chip: SyllabusChip) => void;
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
  savedCount: number;
  onOpenShelf: () => void;
  user: User | null;
  authReady: boolean;
  guestRunsUsed: number;
  guestRunLimit: number;
  onOpenAuth: () => void;
  onLogout: () => void;
  onSubmit: () => void;
  isLoading: boolean;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
}

const MODE_OPTIONS: { mode: WorkflowMode; label: string }[] = [
  { mode: 'study-guide', label: 'Study' },
  { mode: 'translate', label: 'Translate' },
  { mode: 'general', label: 'Guided' },
];

function formatPhotoSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type Snowball = {
  id: number;
  xRatio: number; // 0..1 across snow rail so layout stays responsive
  radius: number;
  dropped?: boolean;
};

type Snowman = {
  id: number;
  xRatio: number;
};

type DragSession =
  | {
      kind: 'sweep';
      startX: number;
      lastX: number;
      currentX: number;
      collected: number;
    }
  | {
      kind: 'ball';
      ballId: number;
    };

const MAX_DOTS = 6;
const SEGMENTS = 28;
const SVG_W = 700;
const SVG_H = 26;

function buildSnowDriftPath(segments: number[]): string {
  const step = SVG_W / (segments.length - 1);
  const pts = segments.map((depth, i) => {
    const x = i * step;
    // Gentle organic wave along the snow top when snow is present
    const wave = Math.sin(i * 0.72) * 2.2 + Math.cos(i * 1.45) * 1.1;
    const h = Math.max(0, depth) * (12 + wave);
    const y = SVG_H - h;
    return { x, y };
  });

  let d = `M 0 ${SVG_H} L ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const mx = ((p0.x + p1.x) / 2).toFixed(1);
    const my = ((p0.y + p1.y) / 2).toFixed(1);
    d += ` Q ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} ${mx} ${my}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)} L ${SVG_W} ${SVG_H} Z`;
  return d;
}

export function CommandBar({
  prompt,
  onPromptChange,
  quickActions,
  activeQuickId,
  onQuickAction,
  activeWorkflow,
  onWorkflowChange,
  markWeight,
  onMarkWeightChange,
  studyLanguage,
  onStudyLanguageChange,
  onSelectSyllabusChip,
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
  savedCount,
  onOpenShelf,
  user,
  authReady,
  guestRunsUsed,
  guestRunLimit,
  onOpenAuth,
  onLogout,
  onSubmit,
  isLoading,
  textareaRef,
}: CommandBarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canSubmit = Boolean(
    prompt.trim() ||
      (attachedPhoto && visionAvailable && !photoFallbackOpen) ||
      (attachedFile && attachedFile.kind !== 'docx')
  );
  const remainingGuestRuns = Math.max(0, guestRunLimit - guestRunsUsed);
  const isAnalyzingCv = Boolean(isLoading && attachedPhoto && visionAvailable && !photoFallbackOpen);
  const langLabelShort =
    studyLanguage === 'en'
      ? 'EN'
      : studyLanguage === 'bn'
        ? 'বাংলা'
        : studyLanguage === 'bilingual'
          ? 'BN+EN'
          : 'Auto';
  const prefersReduced = useReducedMotion() ?? false;
  const [isFocused, setIsFocused] = useState(false);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [dotCount, setDotCount] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  const snowCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const nextIdRef = useRef(1);
  const dragRef = useRef<DragSession | null>(null);
  const segmentClearedAtRef = useRef<number[]>(Array.from({ length: SEGMENTS }, () => 0));
  const snowballsRef = useRef<Snowball[]>([]);

  const [snowSegments, setSnowSegments] = useState<number[]>(() =>
    Array.from({ length: SEGMENTS }, () => 1)
  );
  const [snowballs, setSnowballs] = useState<Snowball[]>([]);
  const [snowmen, setSnowmen] = useState<Snowman[]>([]);
  const [activeSweepBall, setActiveSweepBall] = useState<{
    xRatio: number;
    radius: number;
  } | null>(null);
  const [activeDragBallId, setActiveDragBallId] = useState<number | null>(null);
  const [isSweeping, setIsSweeping] = useState(false);

  snowballsRef.current = snowballs;

  const shouldAnimate = !isFocused && prompt.length === 0;
  const snowPath = useMemo(() => buildSnowDriftPath(snowSegments), [snowSegments]);

  // Animated placeholder cycling
  useEffect(() => {
    if (!shouldAnimate) return;

    if (prefersReduced) {
      const id = window.setInterval(() => {
        setPhraseIndex((prev) => (prev + 1) % CYCLING_PLACEHOLDERS.length);
      }, 3600);
      return () => window.clearInterval(id);
    }

    let timeoutId: number;
    if (isExiting) {
      timeoutId = window.setTimeout(() => {
        setIsExiting(false);
        setDotCount(0);
        setPhraseIndex((prev) => (prev + 1) % CYCLING_PLACEHOLDERS.length);
      }, 260);
    } else if (dotCount < MAX_DOTS) {
      const delay = dotCount === 0 ? 520 : 210;
      timeoutId = window.setTimeout(() => {
        setDotCount((prev) => prev + 1);
      }, delay);
    } else {
      timeoutId = window.setTimeout(() => {
        setIsExiting(true);
      }, 640);
    }

    return () => window.clearTimeout(timeoutId);
  }, [shouldAnimate, dotCount, isExiting, prefersReduced]);

  // Ambient falling snow canvas
  useEffect(() => {
    if (prefersReduced) return;
    const canvas = snowCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = width < 640 ? 40 : 80;
    const flakes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1 + Math.random() * 2.1,
      vy: 0.55 + Math.random() * 1.1,
      vx: -0.25 + Math.random() * 0.5,
      alpha: 0.28 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
    }));

    const tick = (now: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(now * 0.001 + f.phase) * 0.25;
        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x < -8) f.x = width + 8;
        if (f.x > width + 8) f.x = -8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha.toFixed(2)})`;
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener('resize', resize, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [prefersReduced]);

  // Keep cleared snow gone for 3.5s, then gently snow it back onto the command box rim
  useEffect(() => {
    if (prefersReduced) return;
    const interval = window.setInterval(() => {
      const now = Date.now();
      setSnowSegments((prev) => {
        let changed = false;
        const next = prev.map((v, i) => {
          if (v >= 1) return 1;
          if (now - segmentClearedAtRef.current[i] < 3500) return v;
          changed = true;
          return Math.min(1, v + 0.045);
        });
        return changed ? next : prev;
      });
    }, 280);
    return () => window.clearInterval(interval);
  }, [prefersReduced]);

  // Remove dropped snowballs after their fall finishes
  useEffect(() => {
    if (!snowballs.some((b) => b.dropped)) return;
    const t = window.setTimeout(() => {
      setSnowballs((prev) => prev.filter((b) => !b.dropped));
    }, 850);
    return () => window.clearTimeout(t);
  }, [snowballs]);

  // Global pointer tracking for sweeping snow (left -> right) & dragging snowballs onto each other
  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      const session = dragRef.current;
      const rail = railRef.current;
      if (!session || !rail) return;

      const rect = rail.getBoundingClientRect();
      const rawRatio = (e.clientX - rect.left) / rect.width;
      const clampedRatio = Math.min(0.97, Math.max(0.03, rawRatio));

      if (session.kind === 'sweep') {
        const innerLeft = rect.left + 20;
        const innerWidth = Math.max(1, rect.width - 40);
        const delta = e.clientX - session.lastX;
        const movingRight = delta > 0;
        const fromRatio = (Math.min(session.lastX, e.clientX) - innerLeft) / innerWidth;
        const toRatio = (Math.max(session.lastX, e.clientX) - innerLeft) / innerWidth;

        const loIdx = Math.max(0, Math.floor(fromRatio * (SEGMENTS - 1)));
        const hiIdx = Math.min(SEGMENTS - 1, Math.ceil(toRatio * (SEGMENTS - 1)));

        let scooped = 0;
        const now = Date.now();
        setSnowSegments((prev) => {
          let changed = false;
          const next = [...prev];
          for (let i = loIdx; i <= hiIdx; i++) {
            if (next[i] > 0.02) {
              scooped += next[i];
              next[i] = 0;
              segmentClearedAtRef.current[i] = now;
              changed = true;
            }
          }
          return changed ? next : prev;
        });

        session.lastX = e.clientX;
        session.currentX = e.clientX;

        if (movingRight || session.collected > 0) {
          session.collected += scooped + (movingRight ? delta * 0.012 : 0);
        }

        // Reveal the growing snowball as you sweep from left to right
        if (e.clientX - session.startX > 14 && session.collected > 0.2) {
          const radius = Math.min(20, 7.5 + Math.sqrt(session.collected) * 3.1);
          setActiveSweepBall({ xRatio: clampedRatio, radius });
        }
      } else {
        // Dragging an existing snowball
        if (rawRatio <= 0.01) {
          const dropId = session.ballId;
          dragRef.current = null;
          setActiveDragBallId(null);
          setSnowballs((prev) =>
            prev.map((b) => (b.id === dropId ? { ...b, dropped: true } : b))
          );
          return;
        }

        const currentBalls = snowballsRef.current;
        const target = currentBalls.find((b) => b.id === session.ballId && !b.dropped);
        if (!target) return;

        // Check if dragged onto another snowball -> merge cleanly into a single snowman
        const partner = currentBalls.find(
          (b) =>
            b.id !== session.ballId &&
            !b.dropped &&
            Math.abs((b.xRatio - clampedRatio) * rect.width) < Math.max(26, b.radius + target.radius - 4)
        );

        if (partner) {
          dragRef.current = null;
          setActiveDragBallId(null);
          const snowmanId = nextIdRef.current++;
          setSnowmen((sm) => [...sm.slice(-4), { id: snowmanId, xRatio: partner.xRatio }]);
          setSnowballs((prev) => prev.filter((b) => b.id !== session.ballId && b.id !== partner.id));
          return;
        }

        setSnowballs((prev) =>
          prev.map((b) =>
            b.id === session.ballId ? { ...b, xRatio: clampedRatio } : b
          )
        );
      }
    };

    const handleUp = () => {
      const session = dragRef.current;
      if (!session) return;

      if (session.kind === 'sweep') {
        const rail = railRef.current;
        if (rail && session.currentX - session.startX > 18 && session.collected > 0.2) {
          const rect = rail.getBoundingClientRect();
          const finalRatio = Math.min(0.96, Math.max(0.04, (session.currentX - rect.left) / rect.width));
          const finalRadius = Math.min(20, 9.5 + Math.sqrt(session.collected) * 3.1);

          const currentBalls = snowballsRef.current;
          const partner = currentBalls.find(
            (b) => !b.dropped && Math.abs((b.xRatio - finalRatio) * rect.width) < b.radius + finalRadius
          );

          if (partner) {
            const snowmanId = nextIdRef.current++;
            setSnowmen((sm) => [...sm.slice(-4), { id: snowmanId, xRatio: partner.xRatio }]);
            setSnowballs((prev) => prev.filter((b) => b.id !== partner.id));
          } else {
            const newId = nextIdRef.current++;
            setSnowballs((prev) => [
              ...prev.slice(-5),
              { id: newId, xRatio: finalRatio, radius: finalRadius },
            ]);
          }
        }
        setActiveSweepBall(null);
        setIsSweeping(false);
      } else {
        setActiveDragBallId(null);
      }

      dragRef.current = null;
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, []);

  const handleRailPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      kind: 'sweep',
      startX: e.clientX,
      lastX: e.clientX,
      currentX: e.clientX,
      collected: 0,
    };
    setIsSweeping(true);
  };

  const handleBallPointerDown = (e: React.PointerEvent<HTMLButtonElement>, ballId: number) => {
    e.stopPropagation();
    dragRef.current = { kind: 'ball', ballId };
    setActiveDragBallId(ballId);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  };

  const currentPhrase = CYCLING_PLACEHOLDERS[phraseIndex];
  const dots = '.'.repeat(dotCount);

  return (
    <div className="mx-auto w-full max-w-[740px] print:hidden">
      {/* Continuous ambient snowfall across the hero/viewport */}
      {!prefersReduced && (
        <canvas
          ref={snowCanvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 print:hidden"
        />
      )}

      {/* Quiet interactive snow rail along the top rim of the command box */}
      <div
        ref={railRef}
        onPointerDown={handleRailPointerDown}
        className={`relative z-20 -mb-[5px] h-11 w-full px-5 select-none touch-none ${
          isSweeping ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Dynamic SVG snow drift that clears as you sweep and refills gently over time */}
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-5 bottom-0 h-[26px] w-[calc(100%-2.5rem)] overflow-visible"
        >
          <defs>
            <linearGradient id="doxa-snow-drift" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="65%" stopColor="#F1F6FD" />
              <stop offset="100%" stopColor="#E3ECF9" />
            </linearGradient>
          </defs>
          <path
            d={snowPath}
            fill="url(#doxa-snow-drift)"
            style={{ filter: 'drop-shadow(0 -2px 8px rgba(255,255,255,0.45))' }}
          />
        </svg>

        {/* Snowmen formed when dragging one snowball onto another */}
        <AnimatePresence>
          {snowmen.map((m) => (
            <motion.div
              key={m.id}
              initial={prefersReduced ? false : { scale: 0.35, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { scale: 0.5, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              style={{ left: `${m.xRatio * 100}%` }}
              className="pointer-events-none absolute bottom-[3px] z-20 -translate-x-1/2 drop-shadow-[0_4px_10px_rgba(15,17,21,0.24)]"
            >
              <svg width="28" height="38" viewBox="0 0 28 38" fill="none">
                <circle cx="14" cy="28" r="9" fill="#FFFFFF" />
                <circle cx="14" cy="16.5" r="6.5" fill="#F8FAFC" />
                <circle cx="14" cy="8.5" r="4.5" fill="#FFFFFF" />
                <circle cx="12.5" cy="7.8" r="0.9" fill="#0F172A" />
                <circle cx="15.5" cy="7.8" r="0.9" fill="#0F172A" />
                <path d="M14 9.2L18 10.2L14 11.1Z" fill="#EA580C" />
                <rect x="9" y="13.5" width="10" height="2.4" rx="1.2" fill="#246BFD" />
              </svg>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Live snowball growing under the cursor while sweeping left -> right */}
        {activeSweepBall && (
          <div
            aria-hidden="true"
            style={{
              left: `${activeSweepBall.xRatio * 100}%`,
              width: activeSweepBall.radius * 2,
              height: activeSweepBall.radius * 2,
            }}
            className="pointer-events-none absolute bottom-[4px] z-30 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_30%_28%,#FFFFFF_0%,#E8F0FA_72%,#CBD5E1_100%)] shadow-[0_4px_12px_rgba(15,17,21,0.28)]"
          />
        )}

        {/* Completed resting snowballs that can be dragged onto one another */}
        {snowballs.map((ball) => {
          const isDragging = activeDragBallId === ball.id;
          return (
            <motion.button
              key={ball.id}
              type="button"
              aria-label="Snowball"
              onPointerDown={(e) => handleBallPointerDown(e, ball.id)}
              animate={
                ball.dropped
                  ? { y: 180, opacity: 0, rotate: -140 }
                  : { y: 0, opacity: 1, rotate: 0 }
              }
              transition={
                ball.dropped
                  ? { duration: 0.72, ease: [0.4, 0, 1, 1] }
                  : { type: 'spring', stiffness: 480, damping: 30 }
              }
              style={{
                left: `${ball.xRatio * 100}%`,
                width: ball.radius * 2,
                height: ball.radius * 2,
              }}
              className={`absolute bottom-[4px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_30%_28%,#FFFFFF_0%,#E8F0FA_70%,#CBD5E1_100%)] shadow-[0_4px_12px_rgba(15,17,21,0.28)] focus-visible:outline-2 focus-visible:outline-[#246BFD] ${
                isDragging
                  ? 'z-30 scale-110 cursor-grabbing'
                  : 'z-10 cursor-grab hover:scale-105'
              }`}
            />
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="doxa-command-card doxa-enter doxa-enter-delay-2 relative z-10 overflow-visible rounded-[26px] bg-white/96 p-5 backdrop-blur-md sm:p-6"
      >
        {/* Top row: input with animated ellipsis-cycle placeholder + subtle ⌘K badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="relative min-h-[60px] w-full">
            <label htmlFor="doxa-command-input" className="sr-only">
              Enter a task or question for D0XA in any language
            </label>

            {shouldAnimate && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden text-left text-[15px] leading-[1.55] text-[#94A3B8] select-none"
              >
                <span
                  className={`inline-block transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isExiting
                      ? '-translate-y-2.5 opacity-0'
                      : 'translate-y-0 opacity-100'
                  }`}
                >
                  {currentPhrase}
                  <span className="inline-block min-w-[2.4em] tracking-[0.04em] text-[#94A3B8]">
                    {dots}
                  </span>
                </span>
              </div>
            )}

            <textarea
              ref={textareaRef}
              id="doxa-command-input"
              rows={2}
              value={prompt}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onChange={(e) => onPromptChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isFocused ? 'Ask anything in your language...' : ''}
              className="relative z-10 min-h-[60px] w-full resize-none bg-transparent text-[15px] leading-[1.55] text-[#0F1115] placeholder:text-[#94A3B8] focus:outline-none"
            />
          </div>

          <kbd
            title="Press Command+K or Ctrl+K to focus"
            aria-label="Keyboard shortcut Command K"
            className="hidden shrink-0 items-center gap-1 rounded-full border border-[#0F1115]/[0.08] bg-[#F8FAFC] px-2.5 py-1 font-mono text-[11px] font-medium tracking-[0.02em] text-[#64748B] select-none sm:inline-flex"
          >
            <Command className="h-3 w-3 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>K</span>
          </kbd>
        </div>

        {/* Hidden shared file picker triggered by marquee Upload Photo item */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onPhotoSelect(file);
            e.target.value = '';
          }}
        />

        {/* Blurred dotted marquee track inside lower/inner edge of command box */}
        <div className="mt-2.5 overflow-hidden rounded-full border border-[#0F1115]/[0.06] bg-[#F8FAFC]/80">
          <div
            aria-label="Quick syllabus topics and photo upload"
            className="doxa-marquee-strip py-1"
          >
            <div className="doxa-marquee-track">
              {[0, 1].map((dupIdx) => (
                <div
                  key={dupIdx}
                  aria-hidden={dupIdx === 1}
                  className="flex shrink-0 items-center gap-0 pr-1"
                >
                  {SYLLABUS_CHIPS.map((chip) => (
                    <span key={`${dupIdx}-${chip.id}`} className="inline-flex items-center">
                      <button
                        type="button"
                        tabIndex={dupIdx === 1 ? -1 : undefined}
                        onClick={() => onSelectSyllabusChip(chip)}
                        className="rounded-full px-2.5 py-1 text-[11.5px] font-medium text-[#475569] transition-colors hover:bg-white/90 hover:text-[#246BFD] cursor-pointer whitespace-nowrap"
                      >
                        {chip.label}
                      </button>
                      <span
                        aria-hidden="true"
                        className="select-none px-1 text-[12px] leading-none text-[#94A3B8]/80"
                      >
                        ·
                      </span>
                    </span>
                  ))}

                  <span className="inline-flex items-center">
                    <button
                      type="button"
                      tabIndex={dupIdx === 1 ? -1 : undefined}
                      onClick={() => fileInputRef.current?.click()}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        attachedPhoto
                          ? 'bg-[#EFF6FF] text-[#1E3A8A]'
                          : 'text-[#334155] hover:bg-white/90 hover:text-[#246BFD]'
                      }`}
                    >
                      <Camera className="h-3 w-3 shrink-0 text-[#246BFD]" strokeWidth={2} />
                      <span>{attachedPhoto ? 'Change Photo' : 'Upload Photo'}</span>
                    </button>
                    <span
                      aria-hidden="true"
                      className="select-none px-1 text-[12px] leading-none text-[#94A3B8]/80"
                    >
                      ·
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Photo / File error message */}
        {(photoError || fileError) && (
          <p
            role="alert"
            className="mt-2.5 rounded-[10px] border border-rose-200 bg-rose-50/80 px-3 py-2 text-[12px] leading-[1.45] text-rose-800"
          >
            {photoError || fileError}
          </p>
        )}

        {/* Attached file chip (PDF / TXT / DOCX) */}
        {attachedFile && (
          <div className="mt-3 flex w-full min-w-0 items-center gap-3 overflow-hidden rounded-[12px] border border-[#0F1115]/[0.08] bg-[#F8FAFC] p-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[#EFF6FF] text-[#246BFD]">
              <FileText className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-medium text-[#0F1115]">
                {attachedFile.name}
              </p>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#64748B]">
                <span className="uppercase">{attachedFile.kind}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{formatPhotoSize(attachedFile.sizeBytes)}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    attachedFile.kind === 'docx'
                      ? 'font-medium text-amber-700'
                      : 'font-medium text-[#246BFD]'
                  }
                >
                  {attachedFile.kind === 'docx' ? 'Paste text to continue' : 'Ready to run'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onFileRemove}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-[#0F1115]/[0.1] bg-white px-2.5 text-[11.5px] font-medium text-[#475569] transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 cursor-pointer whitespace-nowrap"
            >
              <X className="h-3 w-3" />
              <span>Remove</span>
            </button>
          </div>
        )}

        {attachedFile?.kind === 'docx' && (
          <div className="mt-2.5 rounded-[12px] border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-[12px] leading-[1.5] text-amber-950">
            DOCX files cannot be parsed directly in the browser. Paste the key lines into the box above, or upload a PDF or TXT copy.
          </div>
        )}

        {/* Live thumbnail preview & Remove option */}
        {attachedPhoto && (
          <div className="mt-3 flex w-full min-w-0 items-center gap-3 overflow-hidden rounded-[12px] border border-[#0F1115]/[0.08] bg-[#F8FAFC] p-2.5">
            <img
              src={attachedPhoto.previewUrl}
              alt={`Preview of ${attachedPhoto.name}`}
              className="h-12 w-12 shrink-0 rounded-[8px] border border-[#0F1115]/[0.08] object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-medium text-[#0F1115]">
                {attachedPhoto.name}
              </p>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#64748B]">
                <span className="tabular-nums">{formatPhotoSize(attachedPhoto.sizeBytes)}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    visionAvailable && !photoFallbackOpen
                      ? 'font-medium text-[#246BFD]'
                      : 'font-medium text-amber-700'
                  }
                >
                  {visionAvailable && !photoFallbackOpen
                    ? 'Ready for revision sheet'
                    : 'Fallback draft mode'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onPhotoRemove}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-[#0F1115]/[0.1] bg-white px-2.5 text-[11.5px] font-medium text-[#475569] transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 cursor-pointer whitespace-nowrap"
            >
              <X className="h-3 w-3" />
              <span>Remove</span>
            </button>
          </div>
        )}

        {/* Honest fallback panel when vision is unavailable or failed */}
        {attachedPhoto && (!visionAvailable || photoFallbackOpen) && (
          <div className="mt-2.5 rounded-[12px] border border-amber-200/80 bg-amber-50/70 px-3 py-2.5 text-[12px] leading-[1.55] text-amber-950">
            <p>
              Direct photo reading is in fallback mode right now. Type or paste the visible lines from your photo into the box above, review any formulas, and tap <strong>Run</strong> to build your revision sheet.
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!prompt.trim()) {
                    onPromptChange(
                      'Convert these lines from my study photo into a structured revision sheet:\n\n'
                    );
                  }
                  textareaRef.current?.focus();
                }}
                className="rounded-full border border-amber-300 bg-white px-2.5 py-1 text-[11.5px] font-medium text-amber-900 hover:bg-amber-100/60 cursor-pointer whitespace-nowrap"
              >
                Paste extracted lines
              </button>
              {visionAvailable && (
                <button
                  type="button"
                  onClick={() => onTogglePhotoFallback(false)}
                  className="text-[11.5px] font-medium text-[#246BFD] underline-offset-4 hover:underline cursor-pointer"
                >
                  Retry photo reading
                </button>
              )}
            </div>
          </div>
        )}

        {/* Bottom row: + Attachment menu + Mode + Mark-Weight + Language + Context pill + Run */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#0F1115]/[0.06] pt-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <AttachmentMenu
              size="sm"
              disabled={isLoading}
              onSelectFile={onFileSelect}
              onSelectImage={onPhotoSelect}
            />

            {/* Compact Mode segmented pill */}
            <div
              role="group"
              aria-label="Workflow mode"
              className="inline-flex items-center rounded-full border border-[#0F1115]/[0.08] bg-[#F8FAFC] p-0.5"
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
                    className={`rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-white text-[#0F1115] shadow-[0_1px_3px_rgba(15,17,21,0.1)]'
                        : 'text-[#64748B] hover:text-[#0F1115]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Sleek Mark-Weight segmented pill (2M | 3M | 5M) */}
            <div
              role="group"
              aria-label="Answer mark weight"
              className={`inline-flex items-center rounded-full border p-0.5 transition-opacity ${
                activeWorkflow === 'study-guide'
                  ? 'border-[#246BFD]/20 bg-[#EFF6FF]/70 opacity-100'
                  : 'border-[#0F1115]/[0.08] bg-[#F8FAFC] opacity-75 hover:opacity-100'
              }`}
            >
              {MARK_WEIGHTS.map((w) => {
                const active = activeWorkflow === 'study-guide' && markWeight === w.value;
                return (
                  <button
                    key={w.value}
                    type="button"
                    title={w.hint}
                    aria-pressed={active}
                    onClick={() => {
                      if (activeWorkflow !== 'study-guide') {
                        onWorkflowChange('study-guide');
                      }
                      onMarkWeightChange(w.value);
                    }}
                    className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap tabular-nums ${
                      active
                        ? 'bg-[#246BFD] text-white shadow-[0_1px_4px_rgba(36,107,253,0.3)]'
                        : 'text-[#475569] hover:text-[#0F1115]'
                    }`}
                  >
                    {w.label}
                  </button>
                );
              })}
            </div>

            {/* Language segmented pill (Auto | বাংলা | BN + EN) */}
            <div
              role="group"
              aria-label="Output language"
              className="inline-flex items-center rounded-full border border-[#0F1115]/[0.08] bg-[#F8FAFC] p-0.5"
            >
              {STUDY_LANGUAGE_OPTIONS.map((lang) => {
                const active = studyLanguage === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onStudyLanguageChange(lang.code)}
                    className={`rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#0F1115] shadow-[0_1px_3px_rgba(15,17,21,0.1)]'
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
            {(attachedPhoto || attachedFile || isAnalyzingCv) && (
              <span
                className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10.5px] font-medium tabular-nums whitespace-nowrap ${
                  isAnalyzingCv
                    ? 'border-[#246BFD]/30 bg-[#EFF6FF] text-[#246BFD]'
                    : 'border-[#0F1115]/[0.08] bg-[#F8FAFC] text-[#64748B]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full bg-[#246BFD] ${isAnalyzingCv ? 'animate-pulse' : ''}`}
                  aria-hidden="true"
                />
                <span>
                  {isAnalyzingCv
                    ? 'Analyzing image (CV)...'
                    : `Ready · ${activeWorkflow === 'study-guide' ? markWeight : 'Guided'} · ${langLabelShort}`}
                </span>
              </span>
            )}

            <button
              type="submit"
              disabled={isLoading || !canSubmit}
              className="doxa-spring-control inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#0F1115] px-5 text-[13px] font-semibold text-white hover:bg-[#246BFD] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246BFD] focus-visible:ring-offset-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Running</span>
                </>
              ) : (
                <>
                  <span>Run</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Compact secondary row: Audience pills + Saved Sheets + single Auth pill */}
      <div className="doxa-enter doxa-enter-delay-3 mt-4 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
        {quickActions.map((action, idx) => {
          const active = activeQuickId === action.id;
          return (
            <button
              key={action.id}
              type="button"
              disabled={isLoading}
              style={{ animationDelay: `${210 + idx * 45}ms` }}
              onClick={() => onQuickAction(action)}
              className={`doxa-spring-control rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246BFD] ${
                active
                  ? 'border-[#246BFD] bg-white text-[#246BFD] shadow-sm backdrop-blur-md'
                  : 'border-white/75 bg-white/86 text-[#0F1115] backdrop-blur-md hover:border-white hover:bg-white hover:shadow-[0_6px_18px_-8px_rgba(15,17,21,0.18)]'
              }`}
            >
              {action.label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenShelf}
          className="doxa-spring-control inline-flex items-center gap-1.5 rounded-full border border-white/75 bg-white/86 px-3.5 py-1.5 text-[12.5px] font-medium text-[#0F1115] backdrop-blur-md hover:border-[#246BFD]/40 hover:bg-white hover:text-[#246BFD] hover:shadow-[0_6px_18px_-8px_rgba(15,17,21,0.18)] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246BFD]"
        >
          <Bookmark className="h-3.5 w-3.5 text-[#246BFD]" strokeWidth={2} />
          <span>Saved Sheets</span>
          {savedCount > 0 && (
            <span className="font-mono text-[11px] font-semibold text-[#246BFD] tabular-nums">
              {savedCount}
            </span>
          )}
        </button>

        {authReady && (
          user ? (
            <button
              type="button"
              onClick={onLogout}
              title={`Signed in as ${user.email ?? 'user'} — click to log out`}
              className="doxa-spring-control inline-flex items-center gap-1.5 rounded-full border border-white/75 bg-white/88 pl-2 pr-3 py-1.5 text-[12.5px] font-medium text-[#0F1115] backdrop-blur-md hover:border-rose-200 hover:bg-white hover:text-rose-700 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246BFD]"
            >
              <LogOut className="h-3.5 w-3.5 text-[#64748B]" strokeWidth={2} />
              <span className="max-w-[110px] truncate">
                {user.displayName?.split(' ')[0] || user.email?.split('@')[0] || 'Log out'}
              </span>
              <span aria-hidden="true" className="text-[#94A3B8]">·</span>
              <span className="font-semibold">Log out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="doxa-spring-control inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-[#0F1115]/90 px-3.5 py-1.5 text-[12.5px] font-semibold text-white backdrop-blur-md hover:bg-[#246BFD] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246BFD]"
            >
              <span>Log in</span>
              <span className="font-mono text-[10.5px] font-normal text-white/75 tabular-nums">
                {remainingGuestRuns}/{guestRunLimit}
              </span>
            </button>
          )
        )}
      </div>
    </div>
  );
}
