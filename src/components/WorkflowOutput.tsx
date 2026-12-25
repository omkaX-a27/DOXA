import { Fragment, useState } from 'react';
import {
  Bookmark,
  Camera,
  Check,
  Copy,
  FileText,
  ListChecks,
  MessageCircle,
  Printer,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  MARK_WEIGHTS,
  type AppTheme,
  type MarkWeight,
  type QuizQuestion,
  type QuizSummary,
  type WorkflowMode,
} from '../data/doxaData';
import { QuizCard } from './QuizCard';

export interface WorkflowRun {
  id: string;
  title?: string;
  prompt: string;
  workflow?: WorkflowMode;
  markWeight?: MarkWeight;
  languageCode: string;
  languageLabel: string;
  workflowLabel: string;
  sourcePhotoName?: string;
  sourceFileName?: string;
  quizSummary?: QuizSummary;
  output: string;
  timestamp: number;
}

interface WorkflowOutputProps {
  compact?: boolean;
  theme?: AppTheme;
  currentPrompt: string;
  languageLabel: string;
  workflowLabel: string;
  markWeight?: MarkWeight;
  sourcePhotoName?: string;
  sourceFileName?: string;
  output: string;
  isLoading: boolean;
  error: string | null;
  recentRuns: WorkflowRun[];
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
  onSelectRecent: (run: WorkflowRun) => void;
  onOpenShelf: () => void;
  onRetry: () => void;
  onClear: () => void;
}

function renderInlineBold(text: string, highlightEnglish = true, isNight = false) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      const inner = part.slice(2, -2);
      const hasEnglish = highlightEnglish && /[A-Za-z]/.test(inner);
      if (hasEnglish) {
        return (
          <strong
            key={i}
            className={
              isNight
                ? 'doxa-keyword-anchor inline rounded-[5px] border border-[#246BFD]/35 bg-[#246BFD]/20 px-1.5 py-[1px] font-semibold text-[#93C5FD]'
                : 'doxa-keyword-anchor inline rounded-[5px] border border-[#246BFD]/15 bg-[#EFF6FF] px-1.5 py-[1px] font-semibold text-[#1E3A8A]'
            }
          >
            {inner}
          </strong>
        );
      }
      return (
        <strong
          key={i}
          className={isNight ? 'font-semibold text-white' : 'font-semibold text-[#0F1115]'}
        >
          {inner}
        </strong>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function SafeMarkdown({ content, isNight = false }: { content: string; isNight?: boolean }) {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];
  let listType: 'ul' | 'ol' | null = null;

  const bodyText = isNight ? 'text-[#E4E4E7]' : 'text-[#334155]';
  const headingText = isNight ? 'text-white' : 'text-[#0F1115]';

  const flushList = (keyPrefix: number) => {
    if (listItems.length === 0) return;
    if (listType === 'ol') {
      blocks.push(
        <ol
          key={`list-${keyPrefix}`}
          className={`my-3 list-decimal space-y-2 pl-5 text-[14px] sm:text-[15px] leading-[1.75] ${bodyText}`}
        >
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineBold(item, true, isNight)}</li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul
          key={`list-${keyPrefix}`}
          className={`my-3 list-disc space-y-2 pl-5 text-[14px] sm:text-[15px] leading-[1.75] ${bodyText} ${
            isNight ? 'marker:text-[#71717A]' : 'marker:text-[#94A3B8]'
          }`}
        >
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineBold(item, true, isNight)}</li>
          ))}
        </ul>
      );
    }
    listItems = [];
    listType = null;
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(index);
      return;
    }

    if (line.startsWith('### ')) {
      flushList(index);
      blocks.push(
        <h4
          key={`h4-${index}`}
          className={`mt-5 mb-1.5 font-display text-[15px] font-semibold tracking-[-0.015em] ${headingText}`}
        >
          {renderInlineBold(line.slice(4), false, isNight)}
        </h4>
      );
      return;
    }

    if (line.startsWith('## ')) {
      flushList(index);
      blocks.push(
        <h3
          key={`h3-${index}`}
          className={`mt-6 first:mt-0 mb-2 font-display text-[18px] font-semibold tracking-[-0.02em] ${headingText}`}
        >
          {renderInlineBold(line.slice(3), false, isNight)}
        </h3>
      );
      return;
    }

    if (line.startsWith('# ')) {
      flushList(index);
      blocks.push(
        <h2
          key={`h2-${index}`}
          className={`mt-6 first:mt-0 mb-2 font-display text-[20px] font-bold tracking-[-0.025em] ${headingText}`}
        >
          {renderInlineBold(line.slice(2), false, isNight)}
        </h2>
      );
      return;
    }

    const unorderedMatch = line.match(/^[-*]\s+(.*)$/);
    if (unorderedMatch) {
      if (listType !== 'ul') {
        flushList(index);
        listType = 'ul';
      }
      listItems.push(unorderedMatch[1]);
      return;
    }

    const orderedMatch = line.match(/^\d+\.\s+(.*)$/);
    if (orderedMatch) {
      if (listType !== 'ol') {
        flushList(index);
        listType = 'ol';
      }
      listItems.push(orderedMatch[1]);
      return;
    }

    flushList(index);
    blocks.push(
      <p
        key={`p-${index}`}
        className={`my-2.5 text-[14px] sm:text-[15px] leading-[1.78] ${bodyText}`}
      >
        {renderInlineBold(line, true, isNight)}
      </p>
    );
  });

  flushList(lines.length);
  return <div>{blocks}</div>;
}

export function WorkflowOutput({
  compact = false,
  theme = 'day',
  currentPrompt,
  languageLabel,
  workflowLabel,
  markWeight,
  sourcePhotoName,
  sourceFileName,
  output,
  isLoading,
  error,
  recentRuns,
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
  onSelectRecent,
  onOpenShelf,
  onRetry,
  onClear,
}: WorkflowOutputProps) {
  const [copied, setCopied] = useState(false);

  const hasContent = Boolean(output || isLoading || error);
  if (!hasContent && recentRuns.length === 0) return null;

  const markMeta = markWeight
    ? MARK_WEIGHTS.find((m) => m.value === markWeight)
    : undefined;

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted frames
    }
  };

  const handlePrintPdf = () => {
    if (!output) return;
    window.print();
  };

  const whatsappText = [
    `D0XA — ${workflowLabel}${markMeta ? ` (${markMeta.badge})` : ''} · ${languageLabel}`,
    currentPrompt,
    '',
    output.replace(/\*\*/g, ''),
  ].join('\n');

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    whatsappText.slice(0, 3500)
  )}`;

  const isNight = theme === 'night';
  const isAnalyzingImage = Boolean(isLoading && sourcePhotoName && !output);

  const articleSurface = compact
    ? isNight
      ? 'doxa-print-sheet rounded-[18px] border border-white/[0.12] bg-[#0A0A0A] p-5 sm:p-6 print:rounded-none print:border-0 print:p-0 print:shadow-none'
      : 'doxa-print-sheet rounded-[18px] border border-[#0F1115]/[0.07] bg-white p-5 sm:p-6 print:rounded-none print:border-0 print:p-0 print:shadow-none'
    : 'doxa-print-sheet rounded-[16px] border border-[#0F1115]/[0.08] bg-white p-5 sm:p-7 shadow-[0_12px_36px_-22px_rgba(15,17,21,0.14)] print:rounded-none print:border-0 print:p-0 print:shadow-none';

  const dividerClass = isNight ? 'border-white/[0.1]' : 'border-[#0F1115]/[0.07]';
  const subtleBtnClass = isNight
    ? 'border-white/[0.14] bg-[#111111] text-[#E4E4E7] hover:border-white/30 hover:text-white'
    : 'border-[#0F1115]/[0.08] text-[#475569] hover:border-[#0F1115]/20 hover:text-[#0F1115]';
  const pdfBtnClass = isNight
    ? 'border-[#246BFD]/40 bg-[#246BFD]/18 text-[#93C5FD] hover:border-[#246BFD]/70 hover:bg-[#246BFD]/28'
    : 'border-[#246BFD]/25 bg-[#EFF6FF] text-[#1E3A8A] hover:border-[#246BFD]/50 hover:bg-[#DBEAFE]';

  return (
    <section
      aria-live="polite"
      className={
        compact
          ? 'w-full print:mt-0 print:max-w-none'
          : 'mx-auto mt-8 w-full max-w-[740px] print:mt-0 print:max-w-none'
      }
    >
      {hasContent && (
        <article className={articleSurface}>
          {/* Print-only subtle D0XA revision sheet header */}
          <div className="hidden print:flex items-center justify-between border-b border-[#0F1115]/15 pb-3 mb-4">
            <div className="flex items-center gap-2.5">
              <span className="font-display text-[17px] font-bold tracking-[-0.03em] text-[#0F1115]">
                D0XA
              </span>
              <span className="text-[11px] font-mono uppercase tracking-[0.08em] text-[#64748B]">
                Revision Sheet
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-[#475569]">
              <span className="font-semibold text-[#0F1115]">{workflowLabel}</span>
              <span>·</span>
              <span>{languageLabel}</span>
              {markMeta && (
                <span className="doxa-keyword-anchor rounded-full border border-[#246BFD]/30 bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#1E3A8A]">
                  {markMeta.badge}
                </span>
              )}
            </div>
          </div>

          {/* Screen header */}
          <div className={`flex flex-wrap items-center justify-between gap-3 border-b pb-3.5 print:hidden ${dividerClass}`}>
            <div className={`flex flex-wrap items-center gap-2 text-[12px] ${isNight ? 'text-[#A1A1AA]' : 'text-[#64748B]'}`}>
              <span
                className={`h-1.5 w-1.5 rounded-full bg-[#246BFD] ${isLoading ? 'animate-pulse' : ''}`}
                aria-hidden="true"
              />
              <span className={`font-semibold ${isNight ? 'text-white' : 'text-[#0F1115]'}`}>
                {workflowLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span>{languageLabel}</span>
              {markMeta && (
                <span
                  className={
                    isNight
                      ? 'rounded-full border border-[#246BFD]/35 bg-[#246BFD]/18 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#93C5FD] tabular-nums'
                      : 'rounded-full border border-[#246BFD]/20 bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#246BFD] tabular-nums'
                  }
                >
                  {markMeta.badge}
                </span>
              )}
              {sourcePhotoName && (
                <span
                  title={sourcePhotoName}
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                    isNight
                      ? 'border-white/[0.12] bg-[#141414] text-[#E4E4E7]'
                      : 'border-[#0F1115]/[0.08] bg-[#F8FAFC] text-[#475569]'
                  }`}
                >
                  <Camera className="h-3 w-3 text-[#246BFD]" />
                  <span>From photo</span>
                </span>
              )}
              {sourceFileName && (
                <span
                  title={sourceFileName}
                  className={`inline-flex max-w-[160px] items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                    isNight
                      ? 'border-white/[0.12] bg-[#141414] text-[#E4E4E7]'
                      : 'border-[#0F1115]/[0.08] bg-[#F8FAFC] text-[#475569]'
                  }`}
                >
                  <FileText className="h-3 w-3 shrink-0 text-[#246BFD]" />
                  <span className="truncate">{sourceFileName}</span>
                </span>
              )}
              {isLoading && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className={isAnalyzingImage ? 'font-medium text-[#60A5FA]' : ''}>
                    {isAnalyzingImage ? 'Analyzing image (CV)...' : 'Streaming'}
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {output && (
                <>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className={`inline-flex h-7 items-center gap-1.5 rounded-[8px] border px-2.5 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${subtleBtnClass}`}
                  >
                    {copied ? (
                      <Check className="h-3 w-3 text-[#246BFD]" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    <span>{copied ? 'Copied' : 'Copy Text'}</span>
                  </button>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex h-7 items-center gap-1.5 rounded-[8px] border px-2.5 text-[12px] font-medium transition-colors whitespace-nowrap ${subtleBtnClass}`}
                  >
                    <MessageCircle className="h-3 w-3" />
                    <span>Share to WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={handlePrintPdf}
                    className={`inline-flex h-7 items-center gap-1.5 rounded-[8px] border px-2.5 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${pdfBtnClass}`}
                  >
                    <Printer className="h-3 w-3 text-[#246BFD]" />
                    <span>Save PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={onToggleQuiz}
                    aria-expanded={quizOpen}
                    className={`inline-flex h-7 items-center gap-1.5 rounded-[8px] border px-2.5 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      quizOpen
                        ? 'border-[#246BFD] bg-[#246BFD] text-white'
                        : isNight
                          ? 'border-white/[0.16] bg-[#111111] text-white hover:border-[#246BFD]/60 hover:bg-[#246BFD]/18 hover:text-[#93C5FD]'
                          : 'border-[#0F1115]/[0.12] bg-white text-[#0F1115] hover:border-[#246BFD]/45 hover:bg-[#F8FAFF] hover:text-[#246BFD]'
                    }`}
                  >
                    <ListChecks className="h-3 w-3" />
                    <span>Quiz Me on This</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={onClear}
                aria-label="Clear output"
                className={`flex h-7 w-7 items-center justify-center rounded-[8px] transition-colors cursor-pointer ${
                  isNight
                    ? 'text-[#A1A1AA] hover:bg-white/[0.08] hover:text-white'
                    : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F1115]'
                }`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <p
            className={`mt-3.5 text-[13px] leading-[1.55] print:mt-0 print:mb-3 print:text-[12px] print:font-medium print:text-[#334155] ${
              isNight ? 'text-[#A1A1AA]' : 'text-[#64748B]'
            }`}
          >
            {currentPrompt}
          </p>

          {error && (
            <div
              className={`mt-4 flex flex-col items-start justify-between gap-3 rounded-[8px] border p-4 sm:flex-row sm:items-center print:hidden ${
                isNight
                  ? 'border-white/[0.12] bg-[#141414]'
                  : 'border-[#0F1115]/[0.08] bg-[#F8FAFC]'
              }`}
            >
              <p className={`text-[13px] leading-[1.55] ${isNight ? 'text-[#E4E4E7]' : 'text-[#334155]'}`}>
                {error}
              </p>
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#246BFD] px-3.5 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#1D5AE0] cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3 w-3" />
                Retry
              </button>
            </div>
          )}

          {output ? (
            <div className={`mt-4 border-t pt-4 print:border-[#0F1115]/10 ${dividerClass}`}>
              <SafeMarkdown content={output} isNight={isNight} />
              <div
                className={`mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-[11px] print:mt-4 print:pt-2 ${dividerClass} ${
                  isNight ? 'text-[#A1A1AA]' : 'text-[#64748B]'
                }`}
              >
                <span>
                  {sourcePhotoName
                    ? 'Drafted from your uploaded photo · double-check formulas and labels against your textbook.'
                    : 'AI study draft · not board-graded. Verify key formulas and dates against your syllabus.'}
                </span>
                <button
                  type="button"
                  onClick={onToggleQuiz}
                  className="inline-flex items-center gap-1 font-medium text-[#60A5FA] underline-offset-4 hover:underline cursor-pointer print:hidden"
                >
                  <ListChecks className="h-3 w-3" />
                  <span>{quizOpen ? 'Hide quiz' : 'Quiz Me on This'}</span>
                </button>
              </div>
            </div>
          ) : (
            isLoading && (
              <div
                className="mt-5 space-y-3 border-t border-[#0F1115]/[0.06] pt-4 print:hidden"
                aria-label={isAnalyzingImage ? 'Analyzing image' : 'Generating response'}
              >
                {isAnalyzingImage && (
                  <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium text-[#246BFD]">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#246BFD]" aria-hidden="true" />
                    <span>Analyzing image (CV)...</span>
                  </p>
                )}
                <div className="doxa-shimmer h-4 w-2/5 rounded-full" />
                <div className="space-y-2">
                  <div className="doxa-shimmer h-3 w-full rounded-full" />
                  <div className="doxa-shimmer h-3 w-11/12 rounded-full" />
                  <div className="doxa-shimmer h-3 w-4/5 rounded-full" />
                </div>
                <div className="grid gap-2 pt-1 sm:grid-cols-2">
                  <div className="doxa-shimmer h-10 rounded-xl" />
                  <div className="doxa-shimmer h-10 rounded-xl" />
                </div>
              </div>
            )
          )}
        </article>
      )}

      {quizOpen && output && (
        <QuizCard
          theme={theme}
          questions={quizQuestions}
          answers={quizAnswers}
          languageLabel={quizLanguageLabel}
          isLoading={quizLoading}
          error={quizError}
          isSaved={quizSaved}
          onSelectAnswer={onSelectQuizAnswer}
          onRetry={onRetryQuiz}
          onSaveSummary={onSaveQuizSummary}
          onBackToSheet={onCloseQuiz}
        />
      )}

      {!compact && recentRuns.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[12px] text-[#64748B] print:hidden">
          <span className="font-mono text-[10px] tracking-[0.1em] text-[#94A3B8]">
            RECENT
          </span>
          {recentRuns.slice(0, 3).map((run) => (
            <button
              key={run.id}
              type="button"
              onClick={() => onSelectRecent(run)}
              className="max-w-[220px] truncate text-[#475569] underline-offset-4 transition-colors hover:text-[#246BFD] hover:underline cursor-pointer"
            >
              {run.title || run.workflowLabel}
              {run.markWeight ? ` · ${run.markWeight}` : ''}
            </button>
          ))}
          <button
            type="button"
            onClick={onOpenShelf}
            className="inline-flex items-center gap-1 font-medium text-[#246BFD] underline-offset-4 hover:underline cursor-pointer whitespace-nowrap"
          >
            <Bookmark className="h-3 w-3" />
            <span>Saved Sheets ({recentRuns.length})</span>
          </button>
        </div>
      )}
    </section>
  );
}
