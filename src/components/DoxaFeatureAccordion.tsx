import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

interface DoxaFeatureAccordionProps {
  onExplore?: () => void;
}

type FeaturePanel = {
  id: string;
  num: string;
  title: string;
  description: string;
  tint: string;
  accent: string;
  preview: React.ReactNode;
};

const PANELS: FeaturePanel[] = [
  {
    id: 'simplify',
    num: '01',
    title: 'Simplify & Explain',
    description:
      'Turns dense notices, PDFs, and forms into clear regional-language summaries with exact deadlines.',
    tint: 'radial-gradient(circle at 18% 85%, rgba(236, 72, 153, 0.22), transparent 55%), linear-gradient(135deg, #FFF5FA 0%, #FFFFFF 60%)',
    accent: '#EC4899',
    preview: (
      <div className="grid gap-3 sm:grid-cols-5">
        <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-sm sm:col-span-3">
          <div className="text-[11px] font-medium text-[#64748B]">Document Breakdown</div>
          <div className="mt-2 space-y-2 text-xs text-[#1E293B]">
            <div className="rounded-lg bg-[#F8FAFC] px-3 py-2">
              1. Key deadline flagged:{' '}
              <span className="font-semibold text-[#0F1115]">15th of next month</span>
            </div>
            <div className="rounded-lg bg-[#F8FAFC] px-3 py-2">
              2. Required document:{' '}
              <span className="font-semibold text-[#0F1115]">Address proof (PDF / photo)</span>
            </div>
            <div className="rounded-lg bg-[#F8FAFC] px-3 py-2">
              3. Tone shifted to:{' '}
              <span className="font-semibold text-[#EC4899]">Simple everyday language</span>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-sm sm:col-span-2">
          <div className="flex items-center justify-between text-[11px] text-[#64748B]">
            <span>Progress</span>
            <span className="tabular-nums font-semibold text-[#0F1115]">3/3</span>
          </div>
          <div className="mt-3 space-y-2 text-[11px] font-medium text-[#334155]">
            <div className="flex items-center gap-2 rounded-lg border border-black/[0.05] px-2.5 py-2">
              <span className="h-2 w-2 rounded-full bg-[#246BFD]" />
              Summary_Handout.pdf
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-black/[0.05] px-2.5 py-2">
              <span className="h-2 w-2 rounded-full bg-[#EC4899]" />
              Deadline_Checklist.txt
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'study',
    num: '02',
    title: 'Study & Exam Prep',
    description:
      'Converts messy class notes into active-recall quizzes, formula sheets, and focused daily revision plans.',
    tint: 'radial-gradient(circle at 20% 80%, rgba(16, 185, 129, 0.20), transparent 55%), linear-gradient(135deg, #F0FDF4 0%, #FFFFFF 60%)',
    accent: '#10B981',
    preview: (
      <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-black/[0.05] pb-2.5">
          <span className="text-xs font-semibold text-[#0F1115]">Weekly Revision Plan</span>
          <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[10px] font-medium text-[#047857]">
            Active Recall
          </span>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-[#64748B]">
                <th className="pb-2 font-medium">Topic</th>
                <th className="pb-2 font-medium">Questions</th>
                <th className="pb-2 font-medium">Readiness</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.04] text-[#1E293B]">
              <tr>
                <td className="py-2 font-medium">Optics & Lenses</td>
                <td className="py-2 tabular-nums">12 Q&A</td>
                <td className="py-2 tabular-nums text-[#047857]">92%</td>
              </tr>
              <tr>
                <td className="py-2 font-medium">Chemical Equations</td>
                <td className="py-2 tabular-nums">10 Q&A</td>
                <td className="py-2 tabular-nums text-[#246BFD]">78%</td>
              </tr>
              <tr>
                <td className="py-2 font-medium">Quadratic Word Problems</td>
                <td className="py-2 tabular-nums">8 Q&A</td>
                <td className="py-2 tabular-nums text-[#047857]">86%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    ),
  },
  {
    id: 'write',
    num: '03',
    title: 'Write & Translate',
    description:
      'Drafts natural messages, emails, and proposals tuned to the exact tone and script your reader expects.',
    tint: 'radial-gradient(circle at 25% 85%, rgba(36, 107, 253, 0.22), transparent 55%), linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 60%)',
    accent: '#246BFD',
    preview: (
      <div className="mx-auto max-w-md rounded-2xl border border-[#246BFD]/20 bg-white p-5 shadow-md">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[#246BFD]">
          <span>Natural Draft Engine</span>
          <span>Tone: Warm & Clear</span>
        </div>
        <p className="mt-3 text-sm text-[#0F1115]">
          “Draft a polite follow-up for a local supplier in simple regional wording with a clear delivery date.”
        </p>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-[11px] text-[#64748B]">2 versions ready (WhatsApp + Email)</span>
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#246BFD] text-xs text-white">
            ↑
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'business',
    num: '04',
    title: 'Local Business',
    description:
      'Plans festival offers, customer follow-ups, and daily checklists so small teams save hours every week.',
    tint: 'radial-gradient(circle at 20% 82%, rgba(245, 158, 11, 0.22), transparent 55%), linear-gradient(135deg, #FFFBEB 0%, #FFFFFF 60%)',
    accent: '#D97706',
    preview: (
      <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-sm">
        <div className="grid grid-cols-3 border-b border-black/[0.05] pb-2 text-[11px] font-medium text-[#64748B]">
          <span>Workflow</span>
          <span>Schedule</span>
          <span>Status</span>
        </div>
        <div className="divide-y divide-black/[0.04] text-xs text-[#1E293B]">
          {[
            { name: 'Morning checklist', time: 'Daily at 09:00', state: 'Active' },
            { name: 'Festival offer copy', time: 'Weekly Mon', state: 'Ready' },
            { name: 'Vendor follow-up', time: 'Daily at 14:00', state: 'Active' },
          ].map((row) => (
            <div key={row.name} className="grid grid-cols-3 items-center py-2.5">
              <span className="font-medium">{row.name}</span>
              <span className="text-[11px] text-[#64748B]">{row.time}</span>
              <span>
                <span className="rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-medium text-[#047857]">
                  {row.state}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'execute',
    num: '05',
    title: 'Action Checklists',
    description:
      'Replaces overwhelming to-do lists with one clear next step calibrated to your real deadline and time.',
    tint: 'radial-gradient(circle at 20% 82%, rgba(99, 102, 241, 0.20), transparent 55%), linear-gradient(135deg, #EEF2FF 0%, #FFFFFF 60%)',
    accent: '#4F46E5',
    preview: (
      <div className="space-y-2.5 rounded-2xl border border-black/[0.06] bg-white p-4 shadow-sm">
        {[
          { step: '01', label: 'Focus block: Finish draft outline', done: true },
          { step: '02', label: 'Review key dates & attach PDF', done: true },
          { step: '03', label: 'Send final summary before 6 PM', done: false },
        ].map((item) => (
          <div
            key={item.step}
            className="flex items-center justify-between rounded-xl border border-black/[0.05] bg-[#FAFAFC] px-3.5 py-2.5 text-xs"
          >
            <div className="flex items-center gap-2.5">
              <span className="tabular-nums font-semibold text-[#246BFD]">{item.step}</span>
              <span className={item.done ? 'text-[#0F1115]' : 'text-[#64748B]'}>
                {item.label}
              </span>
            </div>
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                item.done ? 'bg-[#246BFD]' : 'border border-black/20'
              }`}
            />
          </div>
        ))}
      </div>
    ),
  },
];

export function DoxaFeatureAccordion({ onExplore }: DoxaFeatureAccordionProps) {
  const prefersReduced = useReducedMotion() ?? false;
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section
      id="workflows"
      className="scroll-mt-20 bg-white px-4 py-24 text-[#0F1115]"
    >
      <div className="mx-auto max-w-6xl">
        {/* Top editorial header matching the reference layout */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#64748B]">
              D0XA WORKFLOWS
            </div>
            <h2 className="mt-3 font-serif text-4xl font-normal tracking-[-0.02em] text-[#0F1115] sm:text-5xl">
              Intelligence, built around you.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#64748B] sm:text-base">
              D0XA connects everyday tasks, regional language clarity, and structured AI execution so you finish real work faster.
            </p>
          </div>

          <button
            type="button"
            onClick={onExplore}
            className="w-fit rounded-full border border-black/10 bg-[#F4F5F7] px-5 py-2.5 text-xs font-medium text-[#0F1115] transition hover:border-[#246BFD] hover:bg-white hover:text-[#246BFD] cursor-pointer sm:text-sm"
          >
            Explore D0XA →
          </button>
        </div>

        {/* Big horizontal expanding accordion */}
        <div className="mt-10 flex min-h-[430px] flex-col overflow-hidden rounded-[24px] border border-black/10 bg-white shadow-[0_24px_60px_rgba(15,17,21,0.06)] md:flex-row">
          {PANELS.map((panel, idx) => {
            const isActive = idx === activeIndex;

            return (
              <motion.div
                key={panel.id}
                layout={!prefersReduced}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => setActiveIndex(idx)}
                className={`relative flex cursor-pointer flex-col border-b border-black/[0.08] last:border-b-0 md:border-r md:border-b-0 md:last:border-r-0 ${
                  isActive
                    ? 'flex-[1_1_auto] bg-white'
                    : 'flex-[0_0_64px] bg-[#FAFAFC] hover:bg-white md:flex-[0_0_72px]'
                }`}
              >
                {isActive ? (
                  <div className="flex h-full flex-col justify-between p-6 sm:p-8">
                    <div>
                      <span className="tabular-nums text-xs font-medium text-[#64748B]">
                        {panel.num}
                      </span>
                      <h3 className="mt-2 font-serif text-2xl font-normal text-[#0F1115] sm:text-3xl">
                        {panel.title}
                      </h3>
                      <p className="mt-2 max-w-md text-xs leading-relaxed text-[#64748B] sm:text-sm">
                        {panel.description}
                      </p>
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={panel.id}
                        initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                        transition={{ duration: 0.25 }}
                        className="mt-8 rounded-[20px] border border-black/[0.06] p-5 sm:p-6"
                        style={{ background: panel.tint }}
                      >
                        {panel.preview}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-label={`Open ${panel.title}`}
                    onClick={() => setActiveIndex(idx)}
                    className="flex h-full w-full items-center justify-between px-5 py-4 text-left cursor-pointer md:flex-col md:px-0 md:py-6"
                  >
                    <span className="tabular-nums text-xs font-medium text-[#64748B]">
                      {panel.num}
                    </span>

                    <span className="text-xs font-medium text-[#334155] md:[writing-mode:vertical-rl] md:rotate-180 md:text-sm">
                      {panel.title}
                    </span>

                    <span className="text-sm font-medium text-[#64748B]">+</span>
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
