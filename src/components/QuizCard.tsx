import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { AppTheme, QuizQuestion } from '../data/doxaData';

interface QuizCardProps {
  theme?: AppTheme;
  questions: QuizQuestion[];
  answers: Record<string, number>;
  languageLabel: string;
  isLoading: boolean;
  error: string | null;
  isSaved: boolean;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onRetry: () => void;
  onSaveSummary: () => void;
  onBackToSheet: () => void;
}

export function QuizCard({
  theme = 'day',
  questions,
  answers,
  languageLabel,
  isLoading,
  error,
  isSaved,
  onSelectAnswer,
  onRetry,
  onSaveSummary,
  onBackToSheet,
}: QuizCardProps) {
  const prefersReduced = useReducedMotion() ?? false;

  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = questions.filter(
    (q) => answers[q.id] !== undefined && answers[q.id] === q.correctIndex
  ).length;
  const allAnswered = questions.length > 0 && answeredCount === questions.length;

  const isNight = theme === 'night';

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className={`mt-4 w-full max-w-full overflow-hidden rounded-[16px] border p-4 sm:p-6 print:hidden ${
        isNight
          ? 'border-white/[0.12] bg-[#0A0A0A]'
          : 'border-[#0F1115]/[0.08] bg-white shadow-[0_12px_36px_-22px_rgba(15,17,21,0.14)]'
      }`}
      aria-label="Practice quiz"
    >
      {/* Header */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2.5 border-b pb-3.5 ${
          isNight ? 'border-white/[0.1]' : 'border-[#0F1115]/[0.07]'
        }`}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              className={`font-display text-[15px] font-semibold tracking-[-0.015em] ${
                isNight ? 'text-white' : 'text-[#0F1115]'
              }`}
            >
              Quiz Me on This
            </h3>
            <span
              className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                isNight
                  ? 'border-white/[0.12] bg-[#141414] text-[#E4E4E7]'
                  : 'border-[#0F1115]/[0.08] bg-[#F8FAFC] text-[#475569]'
              }`}
            >
              {languageLabel}
            </span>
            {questions.length > 0 && (
              <span
                className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                  isNight
                    ? 'border-[#246BFD]/35 bg-[#246BFD]/20 text-[#93C5FD]'
                    : 'border-[#246BFD]/20 bg-[#EFF6FF] text-[#246BFD]'
                }`}
              >
                {correctCount}/{questions.length}
              </span>
            )}
          </div>
          <p className={`mt-1 text-[11.5px] leading-[1.45] ${isNight ? 'text-[#A1A1AA]' : 'text-[#64748B]'}`}>
            Grounded strictly in your current notes · practice self-check, not board-graded.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToSheet}
          className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
            isNight
              ? 'border-white/[0.14] bg-[#141414] text-[#E4E4E7] hover:border-white/30 hover:text-white'
              : 'border-[#0F1115]/[0.08] bg-white text-[#475569] hover:border-[#0F1115]/20 hover:text-[#0F1115]'
          }`}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Sheet</span>
        </button>
      </div>

      {/* Loading skeleton */}
      {isLoading && (
        <div className="mt-5 space-y-4" aria-label="Generating practice quiz">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="space-y-2.5 rounded-[12px] border border-[#0F1115]/[0.06] bg-[#F8FAFC]/70 p-3.5"
            >
              <div className="doxa-shimmer h-4 w-4/5 rounded-full" />
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="doxa-shimmer h-9 rounded-lg" />
                <div className="doxa-shimmer h-9 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error state */}
      {!isLoading && error && (
        <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-[10px] border border-[#0F1115]/[0.08] bg-[#F8FAFC] p-4 sm:flex-row sm:items-center">
          <p className="text-[13px] leading-[1.55] text-[#334155]">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#0F1115] px-3.5 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#246BFD] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Questions */}
      {!isLoading && !error && questions.length > 0 && (
        <div className="mt-4 space-y-4">
          {questions.map((q, qIdx) => {
            const picked = answers[q.id];
            const isAnswered = picked !== undefined;
            const isCorrect = isAnswered && picked === q.correctIndex;

            return (
              <div
                key={q.id}
                className={`min-w-0 rounded-[12px] border p-3.5 sm:p-4 ${
                  isNight
                    ? 'border-white/[0.1] bg-[#111111]'
                    : 'border-[#0F1115]/[0.07] bg-[#F8FAFC]/60'
                }`}
              >
                <p
                  className={`text-[13.5px] sm:text-[14px] font-semibold leading-[1.6] ${
                    isNight ? 'text-white' : 'text-[#0F1115]'
                  }`}
                >
                  <span className="mr-1.5 font-mono text-[12px] text-[#60A5FA] tabular-nums">
                    Q{qIdx + 1}.
                  </span>
                  {q.question}
                </p>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const chosen = picked === optIdx;
                    const rightOption = optIdx === q.correctIndex;

                    let stateClass = isNight
                      ? 'border-white/[0.12] bg-[#0A0A0A] text-[#E4E4E7] hover:border-[#246BFD]/60 hover:bg-[#246BFD]/15'
                      : 'border-[#0F1115]/[0.09] bg-white text-[#334155] hover:border-[#246BFD]/45 hover:bg-[#F8FAFF]';
                    if (isAnswered) {
                      if (rightOption) {
                        stateClass = isNight
                          ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200 font-medium'
                          : 'border-emerald-500/45 bg-emerald-50/80 text-emerald-950 font-medium';
                      } else if (chosen && !rightOption) {
                        stateClass = isNight
                          ? 'border-rose-500/50 bg-rose-500/15 text-rose-200'
                          : 'border-rose-400/50 bg-rose-50/80 text-rose-950';
                      } else {
                        stateClass = isNight
                          ? 'border-white/[0.06] bg-[#0A0A0A]/60 text-[#71717A]'
                          : 'border-[#0F1115]/[0.06] bg-white/60 text-[#94A3B8]';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => onSelectAnswer(q.id, optIdx)}
                        className={`flex min-h-[42px] w-full min-w-0 items-start gap-2 rounded-[10px] border px-3 py-2 text-left text-[13px] leading-[1.45] transition-colors ${stateClass} ${
                          isAnswered ? 'cursor-default' : 'cursor-pointer'
                        }`}
                      >
                        <span
                          className={`mt-[1px] shrink-0 font-mono text-[11px] font-semibold uppercase ${
                            isNight ? 'text-[#A1A1AA]' : 'text-[#64748B]'
                          }`}
                        >
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span className="min-w-0 flex-1 break-words">{opt}</span>
                        {isAnswered && rightOption && (
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        )}
                        {isAnswered && chosen && !rightOption && (
                          <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div
                    className={`mt-3 rounded-[10px] border px-3 py-2.5 text-[12.5px] leading-[1.6] ${
                      isNight
                        ? 'border-[#246BFD]/35 bg-[#246BFD]/15 text-[#BFDBFE]'
                        : 'border-[#246BFD]/15 bg-[#EFF6FF]/65 text-[#1E3A8A]'
                    }`}
                  >
                    <p className="font-semibold">
                      {isCorrect ? 'Correct.' : 'Review from your notes:'}{' '}
                      <span className={isNight ? 'font-normal text-[#E4E4E7]' : 'font-normal text-[#1E3A8A]/90'}>
                        {q.explanation}
                      </span>
                    </p>
                    {q.sourceCue && (
                      <p className={`mt-1 text-[11.5px] break-words ${isNight ? 'text-[#A1A1AA]' : 'text-[#475569]'}`}>
                        Note cue: “{q.sourceCue}”
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Summary & actions bar */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2.5 border-t pt-3.5 ${
              isNight ? 'border-white/[0.1]' : 'border-[#0F1115]/[0.07]'
            }`}
          >
            <p className={`text-[12.5px] tabular-nums ${isNight ? 'text-[#A1A1AA]' : 'text-[#475569]'}`}>
              {allAnswered ? (
                <span>
                  Session score:{' '}
                  <strong className={`font-semibold ${isNight ? 'text-white' : 'text-[#0F1115]'}`}>
                    {correctCount}/{questions.length}
                  </strong>
                </span>
              ) : (
                <span>
                  Answered {answeredCount}/{questions.length} · pick an answer to check
                </span>
              )}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              {answeredCount > 0 && (
                <button
                  type="button"
                  onClick={onSaveSummary}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isSaved
                      ? isNight
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                        : 'border-emerald-500/35 bg-emerald-50 text-emerald-800'
                      : isNight
                        ? 'border-[#246BFD]/35 bg-[#246BFD]/18 text-[#93C5FD] hover:border-[#246BFD]/60 hover:bg-[#246BFD]/28'
                        : 'border-[#246BFD]/25 bg-[#EFF6FF] text-[#1E3A8A] hover:border-[#246BFD]/50 hover:bg-[#DBEAFE]'
                  }`}
                >
                  {isSaved ? (
                    <>
                      <BookmarkCheck className="h-3.5 w-3.5" />
                      <span>Saved to Shelf</span>
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="h-3.5 w-3.5" />
                      <span>Save Quiz Summary</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={onRetry}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isNight
                    ? 'border-white/[0.14] bg-[#141414] text-[#E4E4E7] hover:border-white/30 hover:text-white'
                    : 'border-[#0F1115]/[0.09] bg-white text-[#475569] hover:border-[#0F1115]/20 hover:text-[#0F1115]'
                }`}
              >
                <RotateCcw className="h-3 w-3" />
                <span>New 3 Questions</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
