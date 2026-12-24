import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { WorkflowMode } from '../data/doxaData';

interface DoxaDoDontDemoProps {
  onLaunchWorkflow: (workflow: WorkflowMode, prompt: string) => void;
}

type DoDontStep = {
  type: 'do' | 'dont';
  tag: string;
  text: string;
  note?: string;
};

type DoxaTab = {
  id: string;
  label: string;
  workflow: WorkflowMode;
  prompt: string;
  tools: string[];
  steps: DoDontStep[];
  cta: string;
};

const DOXA_TABS: DoxaTab[] = [
  {
    id: 'explain',
    label: 'Simplify & Explain',
    workflow: 'translate',
    prompt: 'Explain this circular in simple language and highlight deadlines.',
    tools: ['PDF', 'Regional Script', 'Checklist'],
    steps: [
      {
        type: 'do',
        tag: 'DO',
        text: 'Paste the exact notice or upload a clear photo for accurate dates',
        note: 'Skill: clarity-pass',
      },
      {
        type: 'dont',
        tag: "DON'T",
        text: "Don't ask for a vague summary without specifying who it's for",
      },
      {
        type: 'do',
        tag: 'DO',
        text: 'Request a 3-bullet action list so nothing gets missed',
      },
    ],
    cta: 'Try Simplify & Explain →',
  },
  {
    id: 'learn',
    label: 'Study & Exam Prep',
    workflow: 'study-guide',
    prompt: 'Turn my chapter notes into active-recall questions and a formula sheet.',
    tools: ['Notes', 'Quiz Mode', 'Revision Sheet'],
    steps: [
      {
        type: 'do',
        tag: 'DO',
        text: 'Share your syllabus topic or paste rough class notes first',
        note: 'Skill: exam-drill',
      },
      {
        type: 'dont',
        tag: "DON'T",
        text: "Don't memorize long AI paragraphs—ask for Q&A drills instead",
      },
      {
        type: 'do',
        tag: 'DO',
        text: 'Flag weak areas so the next round focuses only on them',
      },
    ],
    cta: 'Try Study & Exam Prep →',
  },
  {
    id: 'draft',
    label: 'Write & Translate',
    workflow: 'grant-letter',
    prompt: 'Draft a polite follow-up message for a local vendor in natural tone.',
    tools: ['Tone Shift', 'Draft', 'Export'],
    steps: [
      {
        type: 'do',
        tag: 'DO',
        text: "State the tone (formal, warm, brief) and the reader's role",
        note: 'Skill: natural-voice',
      },
      {
        type: 'dont',
        tag: "DON'T",
        text: "Don't copy word-for-word literal translations without a tone check",
      },
      {
        type: 'do',
        tag: 'DO',
        text: 'Ask for two versions: short WhatsApp and full email',
      },
    ],
    cta: 'Try Write & Translate →',
  },
  {
    id: 'launch',
    label: 'Local Business',
    workflow: 'business-plan',
    prompt: 'Create a 7-day festival offer plan for my neighborhood store.',
    tools: ['Offer Plan', 'WhatsApp Copy', 'Tracker'],
    steps: [
      {
        type: 'do',
        tag: 'DO',
        text: 'Include your margin limit, target crowd, and budget upfront',
        note: 'Skill: pilot-plan',
      },
      {
        type: 'dont',
        tag: "DON'T",
        text: "Don't run generic ad copy without naming your actual product & offer",
      },
      {
        type: 'do',
        tag: 'DO',
        text: 'End with one clear reply action (call, visit, or DM)',
      },
    ],
    cta: 'Try Local Business →',
  },
  {
    id: 'execute',
    label: 'Action Checklists',
    workflow: 'general',
    prompt: "Break this week's project into one realistic step per day.",
    tools: ['Daily Focus', 'Milestones', 'Calendar'],
    steps: [
      {
        type: 'do',
        tag: 'DO',
        text: 'Give your real deadline and how many hours you have per day',
        note: 'Skill: single-next-step',
      },
      {
        type: 'dont',
        tag: "DON'T",
        text: "Don't overload a single day with 10 unprioritized tasks",
      },
      {
        type: 'do',
        tag: 'DO',
        text: 'Pick one non-negotiable task to finish before noon',
      },
    ],
    cta: 'Try Action Checklists →',
  },
];

export function DoxaDoDontDemo({ onLaunchWorkflow }: DoxaDoDontDemoProps) {
  const prefersReduced = useReducedMotion() ?? false;
  const [activeId, setActiveId] = useState(DOXA_TABS[0].id);
  const [typed, setTyped] = useState(prefersReduced ? DOXA_TABS[0].prompt : '');
  const [userEdited, setUserEdited] = useState(false);

  const active = DOXA_TABS.find((t) => t.id === activeId) ?? DOXA_TABS[0];

  useEffect(() => {
    if (userEdited) return;
    if (prefersReduced) {
      setTyped(active.prompt);
      return;
    }

    let i = 0;
    setTyped('');
    const timer = window.setInterval(() => {
      i += 1;
      setTyped(active.prompt.slice(0, i));
      if (i >= active.prompt.length) window.clearInterval(timer);
    }, 24);

    return () => window.clearInterval(timer);
  }, [active, userEdited, prefersReduced]);

  const handleSelect = (id: string) => {
    setUserEdited(false);
    setActiveId(id);
  };

  return (
    <section
      id="demo"
      className="relative scroll-mt-20 overflow-hidden bg-white px-4 py-20 text-[#0F1115]"
    >
      {/* Soft seamless blush-pink watercolor wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 50% at 50% 55%, rgba(236, 72, 153, 0.16) 0%, rgba(244, 114, 182, 0.09) 42%, rgba(255, 255, 255, 0) 78%)',
        }}
      />

      <div className="relative mx-auto flex max-w-4xl flex-col items-center">
        {/* Refined editorial serif heading matching the hero */}
        <div className="mb-10 max-w-2xl text-center">
          <h2 className="font-serif text-3xl font-normal tracking-[-0.02em] text-[#0F1115] sm:text-5xl sm:leading-[1.1]">
            From First Thought
            <br />
            To Finished Work
          </h2>
        </div>

        {/* D0XA-specific pill tabs */}
        <div
          role="tablist"
          aria-label="D0XA workflow categories"
          className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
        >
          {DOXA_TABS.map((tab) => {
            const isActive = tab.id === activeId;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => handleSelect(tab.id)}
                className={`relative rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer sm:text-sm ${
                  isActive ? 'text-[#0F1115]' : 'text-[#64748B] hover:text-[#0F1115]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="doxaDoDontPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full border border-black/[0.06] bg-white shadow-[0_2px_10px_rgba(15,17,21,0.06)]"
                  />
                )}
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Main Card: Prompt Box + Do / Don't Text Bars Underneath */}
        <div className="mt-5 w-full max-w-2xl rounded-[26px] border border-black/[0.08] bg-white p-4 shadow-[0_20px_55px_rgba(15,17,21,0.07)] sm:p-5">
          {/* Prompt input box */}
          <div className="rounded-[18px] border border-black/[0.07] bg-[#FAFAFC] px-4 py-4">
            <div className="flex items-center">
              <input
                type="text"
                value={typed}
                onChange={(e) => {
                  setUserEdited(true);
                  setTyped(e.target.value);
                }}
                aria-label="Workflow prompt preview"
                className="w-full bg-transparent text-sm text-[#0F1115] outline-none sm:text-[15px]"
              />
              {!userEdited && typed.length < active.prompt.length && (
                <span className="ml-1 h-4 w-[1.5px] shrink-0 animate-pulse bg-[#246BFD]" />
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-black/10 bg-white text-[#475569]">
                +
              </span>
              <span>Using</span>
              {active.tools.map((tool) =>
                tool === 'Calendar' ? (
                  <span
                    key={tool}
                    title="Calendar"
                    className="inline-flex h-6 items-center justify-center rounded-full border border-black/[0.06] bg-white px-2"
                  >
                    <img
                      src="/assets/aistudio/g_callender_08ba65e4.png"
                      alt="Calendar"
                      className="h-[18px] w-[18px] shrink-0 object-cover object-center"
                    />
                  </span>
                ) : (
                  <span
                    key={tool}
                    className="inline-flex h-6 items-center rounded-full border border-black/[0.06] bg-white px-2.5 text-[11px] font-medium text-[#334155]"
                  >
                    {tool}
                  </span>
                ),
              )}
            </div>
          </div>

          {/* Step bars underneath showing what to DO and what NOT to do */}
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="mt-4 space-y-2.5 px-1"
            >
              {active.steps.map((step, i) => {
                const isDo = step.type === 'do';
                return (
                  <div
                    key={`${step.tag}-${i}`}
                    className="flex flex-wrap items-center gap-2.5 rounded-xl border border-black/[0.05] bg-white px-3 py-2.5 text-xs sm:text-[13px]"
                  >
                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                        isDo
                          ? 'bg-[#EFF6FF] text-[#246BFD]'
                          : 'bg-[#FDF2F8] text-[#BE185D]'
                      }`}
                    >
                      {isDo ? '✓' : '✕'}
                    </span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${
                        isDo
                          ? 'bg-[#EFF6FF] text-[#246BFD]'
                          : 'bg-[#FDF2F8] text-[#BE185D]'
                      }`}
                    >
                      {step.tag}
                    </span>
                    <span className="flex-1 text-[#334155]">{step.text}</span>
                    {step.note && (
                      <span className="rounded-full bg-[#F5F3FF] px-2 py-0.5 text-[10px] font-medium text-[#4F46E5]">
                        {step.note}
                      </span>
                    )}
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom CTA Pill */}
        <motion.button
          type="button"
          whileHover={prefersReduced ? undefined : { y: -1 }}
          whileTap={prefersReduced ? undefined : { scale: 0.97 }}
          onClick={() => onLaunchWorkflow(active.workflow, typed.trim() || active.prompt)}
          className="mt-7 rounded-full border border-black/10 bg-white px-5 py-2.5 text-xs font-medium text-[#0F1115] shadow-sm transition hover:border-[#246BFD] hover:text-[#246BFD] cursor-pointer sm:text-sm"
        >
          {active.cta}
        </motion.button>
      </div>
    </section>
  );
}
