import { Fragment, useState } from 'react';
import { Check, Copy, Download, RotateCcw, X } from 'lucide-react';

export interface WorkflowRun {
  id: string;
  prompt: string;
  languageCode: string;
  languageLabel: string;
  workflowLabel: string;
  output: string;
  timestamp: number;
}

interface WorkflowOutputProps {
  currentPrompt: string;
  languageLabel: string;
  workflowLabel: string;
  output: string;
  isLoading: boolean;
  error: string | null;
  recentRuns: WorkflowRun[];
  onSelectRecent: (run: WorkflowRun) => void;
  onRetry: () => void;
  onClear: () => void;
}

function renderInlineBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-[#0F1115]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function SafeMarkdown({ content }: { content: string }) {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];
  let listType: 'ul' | 'ol' | null = null;

  const flushList = (keyPrefix: number) => {
    if (listItems.length === 0) return;
    if (listType === 'ol') {
      blocks.push(
        <ol
          key={`list-${keyPrefix}`}
          className="my-3 list-decimal space-y-1.5 pl-5 text-[14px] sm:text-[15px] leading-[1.7] text-[#334155]"
        >
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineBold(item)}</li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul
          key={`list-${keyPrefix}`}
          className="my-3 list-disc space-y-1.5 pl-5 text-[14px] sm:text-[15px] leading-[1.7] text-[#334155] marker:text-[#94A3B8]"
        >
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineBold(item)}</li>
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
          className="mt-5 mb-1.5 font-display text-[15px] font-semibold tracking-[-0.015em] text-[#0F1115]"
        >
          {renderInlineBold(line.slice(4))}
        </h4>
      );
      return;
    }

    if (line.startsWith('## ')) {
      flushList(index);
      blocks.push(
        <h3
          key={`h3-${index}`}
          className="mt-6 first:mt-0 mb-2 font-display text-[18px] font-semibold tracking-[-0.02em] text-[#0F1115]"
        >
          {renderInlineBold(line.slice(3))}
        </h3>
      );
      return;
    }

    if (line.startsWith('# ')) {
      flushList(index);
      blocks.push(
        <h2
          key={`h2-${index}`}
          className="mt-6 first:mt-0 mb-2 font-display text-[20px] font-bold tracking-[-0.025em] text-[#0F1115]"
        >
          {renderInlineBold(line.slice(2))}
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
      <p key={`p-${index}`} className="my-2.5 text-[14px] sm:text-[15px] leading-[1.72] text-[#334155]">
        {renderInlineBold(line)}
      </p>
    );
  });

  flushList(lines.length);
  return <div>{blocks}</div>;
}

export function WorkflowOutput({
  currentPrompt,
  languageLabel,
  workflowLabel,
  output,
  isLoading,
  error,
  recentRuns,
  onSelectRecent,
  onRetry,
  onClear,
}: WorkflowOutputProps) {
  const [copied, setCopied] = useState(false);

  const hasContent = Boolean(output || isLoading || error);
  if (!hasContent && recentRuns.length === 0) return null;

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

  const handleDownload = () => {
    if (!output) return;
    const blob = new Blob(
      [`# D0XA — ${workflowLabel} (${languageLabel})\n\nPrompt: ${currentPrompt}\n\n${output}`],
      { type: 'text/markdown;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `d0xa-${workflowLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section aria-live="polite" className="mx-auto mt-8 w-full max-w-[740px]">
      {hasContent && (
        <div className="rounded-[12px] border border-[#0F1115]/[0.08] bg-white p-5 sm:p-7 shadow-[0_12px_36px_-22px_rgba(15,17,21,0.14)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0F1115]/[0.07] pb-3.5">
            <div className="flex items-center gap-2 text-[12px] text-[#64748B]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${isLoading ? 'bg-[#246BFD] animate-pulse' : 'bg-[#246BFD]'}`}
                aria-hidden="true"
              />
              <span className="font-semibold text-[#0F1115]">{workflowLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{languageLabel}</span>
              {isLoading && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Streaming</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {output && (
                <>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex h-7 items-center gap-1.5 rounded-[8px] border border-[#0F1115]/[0.08] px-2.5 text-[12px] font-medium text-[#475569] transition-colors hover:border-[#0F1115]/20 hover:text-[#0F1115] cursor-pointer whitespace-nowrap"
                  >
                    {copied ? <Check className="h-3 w-3 text-[#246BFD]" /> : <Copy className="h-3 w-3" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex h-7 items-center gap-1.5 rounded-[8px] border border-[#0F1115]/[0.08] px-2.5 text-[12px] font-medium text-[#475569] transition-colors hover:border-[#0F1115]/20 hover:text-[#0F1115] cursor-pointer whitespace-nowrap"
                  >
                    <Download className="h-3 w-3" />
                    <span>Save .md</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={onClear}
                aria-label="Clear output"
                className="flex h-7 w-7 items-center justify-center rounded-[8px] text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F1115] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <p className="mt-3.5 text-[13px] leading-[1.55] text-[#64748B]">
            {currentPrompt}
          </p>

          {error && (
            <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-[8px] border border-[#0F1115]/[0.08] bg-[#F8FAFC] p-4 sm:flex-row sm:items-center">
              <p className="text-[13px] leading-[1.55] text-[#334155]">{error}</p>
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#0F1115] px-3.5 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#246BFD] cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3 w-3" />
                Retry
              </button>
            </div>
          )}

          {output ? (
            <div className="mt-4 border-t border-[#0F1115]/[0.06] pt-4">
              <SafeMarkdown content={output} />
            </div>
          ) : (
            isLoading && (
              <div className="mt-5 space-y-3 border-t border-[#0F1115]/[0.06] pt-4" aria-label="Generating response">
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
        </div>
      )}

      {recentRuns.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[12px] text-[#64748B]">
          <span className="font-mono text-[10px] tracking-[0.1em] text-[#94A3B8]">
            RECENT
          </span>
          {recentRuns.slice(0, 3).map((run) => (
            <button
              key={run.id}
              type="button"
              onClick={() => onSelectRecent(run)}
              className="max-w-[210px] truncate text-[#475569] underline-offset-4 transition-colors hover:text-[#246BFD] hover:underline cursor-pointer"
            >
              {run.workflowLabel} · {run.languageLabel}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
