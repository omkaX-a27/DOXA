import { useEffect, useState } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import {
  CYCLING_PLACEHOLDERS,
  type AudienceQuickAction,
} from '../data/doxaData';

interface CommandBarProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  quickActions: AudienceQuickAction[];
  activeQuickId: string | null;
  onQuickAction: (action: AudienceQuickAction) => void;
  onSubmit: () => void;
  isLoading: boolean;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
}

const MAX_DOTS = 6;

export function CommandBar({
  prompt,
  onPromptChange,
  quickActions,
  activeQuickId,
  onQuickAction,
  onSubmit,
  isLoading,
  textareaRef,
}: CommandBarProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [dotCount, setDotCount] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  const shouldAnimate = !isFocused && prompt.length === 0;

  useEffect(() => {
    if (!shouldAnimate) {
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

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
      // Hold briefly at full ellipsis before wiping upward
      timeoutId = window.setTimeout(() => {
        setIsExiting(true);
      }, 640);
    }

    return () => window.clearTimeout(timeoutId);
  }, [shouldAnimate, dotCount, isExiting]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  };

  const currentPhrase = CYCLING_PLACEHOLDERS[phraseIndex];
  const dots = '.'.repeat(dotCount);

  return (
    <div className="mx-auto w-full max-w-[740px]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="doxa-command-card doxa-enter doxa-enter-delay-2 relative rounded-[26px] bg-white/96 p-5 backdrop-blur-md sm:p-6"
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
            className="shrink-0 rounded-full border border-[#0F1115]/[0.08] bg-[#F8FAFC] px-2.5 py-1 font-mono text-[11px] font-medium text-[#64748B] select-none"
          >
            ⌘K
          </kbd>
        </div>

        {/* Bottom row: only the rounded Run → pill button right-aligned */}
        <div className="mt-3 flex items-center justify-end border-t border-[#0F1115]/[0.06] pt-3.5">
          <button
            type="submit"
            disabled={isLoading || !prompt.trim()}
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
      </form>

      {/* 4 fully rounded pill-shaped persona quick-action buttons */}
      <div className="doxa-enter doxa-enter-delay-3 mt-4 flex flex-wrap items-center justify-center gap-2">
        {quickActions.map((action, idx) => {
          const active = activeQuickId === action.id;
          return (
            <button
              key={action.id}
              type="button"
              disabled={isLoading}
              style={{ animationDelay: `${210 + idx * 45}ms` }}
              onClick={() => onQuickAction(action)}
              className={`doxa-spring-control rounded-full border px-4 py-2 text-[13px] font-medium cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246BFD] ${
                active
                  ? 'border-[#246BFD] bg-white text-[#246BFD] shadow-sm backdrop-blur-md'
                  : 'border-white/75 bg-white/86 text-[#0F1115] backdrop-blur-md hover:border-white hover:bg-white hover:shadow-[0_6px_18px_-8px_rgba(15,17,21,0.18)]'
              }`}
            >
              {action.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
