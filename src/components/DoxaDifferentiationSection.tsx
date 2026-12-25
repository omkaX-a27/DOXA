import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

type PillarCard = {
  id: string;
  title: string;
  summary: string;
  points: string[];
  highlight: string;
};

const TOP_PILLARS: PillarCard[] = [
  {
    id: 'workflow-first',
    title: 'Guided, not blank-canvas',
    summary:
      'Generic chat boxes make you guess the right prompt every time. D0XA structures the task, guardrails, and next step from the start.',
    highlight: 'Cobalt workflow routing',
    points: [
      'Pre-structured paths for notices, study sheets, and operations',
      "Built-in Do / Don't rules so outputs stay usable",
      'One-click export instead of copy-paste chaos',
      'Consistent formatting across every session',
    ],
  },
  {
    id: 'script-native',
    title: 'Regional fluency by default',
    summary:
      'Not an afterthought translation layer. Scripts, registers, deadlines, and everyday context stay intact across Indian languages.',
    highlight: 'Zero 5-language cap',
    points: [
      'Natural phrasing tailored to real local context',
      'Preserves numbers, dates, and intent across scripts',
      'Switchable tone without rewriting your core task',
      'Designed for low-friction mobile & desktop reading',
    ],
  },
];

const GOVERNANCE_PILLS = [
  { label: 'Server-side key isolation', tone: 'bg-[#EFF6FF] text-[#246BFD] border-[#246BFD]/20' },
  { label: 'Hashed credential storage', tone: 'bg-[#ECFDF5] text-[#047857] border-emerald-500/20' },
  { label: 'Data-minimization first', tone: 'bg-[#FDF2F8] text-[#BE185D] border-pink-500/20' },
  { label: 'Scoped workflow access', tone: 'bg-[#F8FAFC] text-[#334155] border-black/10' },
  { label: 'Traceable run logs', tone: 'bg-[#EEF2FF] text-[#4F46E5] border-indigo-500/20' },
  { label: 'Regional residency ready', tone: 'bg-[#FFFBEB] text-[#B45309] border-amber-500/20' },
];

export function DoxaDifferentiationSection() {
  const prefersReduced = useReducedMotion() ?? false;
  const [selectedPillar, setSelectedPillar] = useState<string>(TOP_PILLARS[0].id);

  return (
    <section
      id="differentiation"
      className="relative scroll-mt-20 overflow-x-clip bg-white px-4 pt-24 pb-28 text-[#0F1115]"
    >
      {/* Subtle seamless blush + cobalt aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: [
            'radial-gradient(50% 42% at 50% 14%, rgba(236, 72, 153, 0.08), transparent 72%)',
            'radial-gradient(45% 40% at 82% 78%, rgba(36, 107, 253, 0.08), transparent 72%)',
          ].join(', '),
        }}
      />

      <div className="relative mx-auto max-w-5xl">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-serif text-4xl font-normal tracking-[-0.025em] text-[#0F1115] sm:text-5xl sm:leading-[1.1]">
            Out of the box. Built different.
          </h2>
          <p className="mt-3.5 text-sm leading-relaxed text-[#64748B] sm:text-base">
            Clarity, control, and real execution. Not bolted on. Architected for how work actually happens from day one.
          </p>
        </div>

        {/* Two side-by-side cards */}
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {TOP_PILLARS.map((card) => {
            const active = selectedPillar === card.id;
            return (
              <motion.div
                key={card.id}
                onClick={() => setSelectedPillar(card.id)}
                whileHover={prefersReduced ? undefined : { y: -2 }}
                transition={{ duration: 0.2 }}
                className={`cursor-pointer rounded-[26px] border bg-white p-7 transition-shadow sm:p-8 ${
                  active
                    ? 'border-[#246BFD]/30 shadow-[0_22px_60px_rgba(36,107,253,0.09)]'
                    : 'border-black/[0.08] shadow-[0_14px_36px_rgba(15,17,21,0.04)] hover:border-black/15'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <h3 className="text-xl font-semibold tracking-tight text-[#0F1115]">
                    {card.title}
                  </h3>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[#F4F5F7] px-3 py-1.5 text-[11px] font-medium leading-none tracking-[0.015em] text-[#334155]">
                    {card.highlight}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
                  {card.summary}
                </p>

                <ul className="mt-6 space-y-3">
                  {card.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm text-[#1E293B]"
                    >
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#246BFD]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </div>

        {/* Full-width bottom trust & architecture bar */}
        <div className="mt-5 overflow-visible rounded-[26px] border border-black/[0.08] bg-white p-7 pb-8 shadow-[0_14px_36px_rgba(15,17,21,0.04)] sm:p-8 sm:pb-9">
          <div className="flex flex-col justify-between gap-6 overflow-visible lg:flex-row lg:items-center">
            <div className="max-w-md">
              <h3 className="text-xl font-semibold tracking-tight text-[#0F1115]">
                Architecture & control
              </h3>
              <p className="mt-2 text-sm leading-relaxed tracking-[0.008em] text-[#64748B]">
                Every workflow runs behind server-side controls, scoped permissions, and clear boundaries—engineered to scale without retrofitting.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 overflow-visible pb-4 sm:pb-5 lg:max-w-xl lg:justify-end">
              {GOVERNANCE_PILLS.map((pill) => (
                <span
                  key={pill.label}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-medium leading-snug tracking-[0.01em] ${pill.tone}`}
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-80" />
                  {pill.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Calm closing CTA before footer */}
        <div className="relative z-20 mt-12 flex flex-col items-center justify-center gap-3 text-center sm:flex-row">
          <a
            href="#workflows"
            className="rounded-full bg-[#0F1115] px-6 py-3 text-sm font-medium tracking-[0.01em] text-white transition hover:bg-[#246BFD] active:scale-95"
          >
            Run a D0XA Workflow →
          </a>
          <a
            href="#proof"
            className="rounded-full border border-black/10 bg-white px-6 py-3 text-sm font-medium tracking-[0.01em] text-[#0F1115] transition hover:border-[#246BFD] hover:text-[#246BFD]"
          >
            Compare Outputs
          </a>
        </div>
      </div>
    </section>
  );
}
