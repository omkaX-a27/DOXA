import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

type WordmarkTexture = {
  id: string;
  imageUrl: string;
};

const TEXTURES: WordmarkTexture[] = [
  {
    id: 'jali',
    imageUrl: '/assets/aistudio/Gemini_Generated_Image_d25ff42b47dec635__3__7eeb0faf.png',
  },
  {
    id: 'ikat',
    imageUrl: '/assets/aistudio/Gemini_Generated_Image_d25ff42b47dec635__2__54d6818d.png',
  },
  {
    id: 'baoli',
    imageUrl: '/assets/aistudio/Gemini_Generated_Image_d25ff42b47dec635_59a70d02.png',
  },
];

const CYCLE_MS = 1400;

export function DoxaMaskedFooter() {
  const prefersReduced = useReducedMotion() ?? false;
  const revealRef = useRef<HTMLDivElement>(null);

  const [slideState, setSlideState] = useState({ idx: 0, prevIdx: 0 });

  // Scroll-driven white -> letters reveal (compositor-friendly opacity & transform only)
  const { scrollYProgress } = useScroll({
    target: revealRef,
    offset: ['start end', 'end end'],
  });

  const veilOpacity = useTransform(scrollYProgress, [0, 0.55, 1], [1, 0.35, 0]);
  const lettersY = useTransform(scrollYProgress, [0, 1], [28, 0]);
  const lettersOpacity = useTransform(scrollYProgress, [0, 0.45, 1], [0.12, 0.85, 1]);

  useEffect(() => {
    if (prefersReduced) return;
    const id = window.setInterval(() => {
      setSlideState((s) => ({
        idx: (s.idx + 1) % TEXTURES.length,
        prevIdx: s.idx,
      }));
    }, CYCLE_MS);
    return () => window.clearInterval(id);
  }, [prefersReduced]);

  const current = TEXTURES[slideState.idx];
  const previous = TEXTURES[slideState.prevIdx];

  return (
    <footer
      id="footer"
      aria-label="D0XA footer"
      className="relative bg-white pb-0 text-[#0F1115]"
    >
      {/* Top footer copy & links */}
      <div className="relative z-20 mx-auto flex max-w-6xl flex-col justify-between gap-6 border-t border-black/[0.08] px-4 pt-12 pb-8 sm:px-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#64748B]">
            D0XA
          </p>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#475569]">
            Guided workflows, regional clarity, and structured execution without blank-canvas friction.
          </p>
        </div>

        <nav
          aria-label="Footer links"
          className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-[#475569]"
        >
          <a
            href="#workflows"
            className="py-1 hover:text-[#0F1115] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#246BFD]"
          >
            Workflows
          </a>
          <a
            href="#proof"
            className="py-1 hover:text-[#0F1115] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#246BFD]"
          >
            Outputs
          </a>
          <a
            href="#differentiation"
            className="py-1 hover:text-[#0F1115] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#246BFD]"
          >
            Architecture
          </a>
        </nav>
      </div>

      {/* Preload texture images so swaps never flash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0"
      >
        {TEXTURES.map((t) => (
          <img key={t.id} src={t.imageUrl} alt="" />
        ))}
      </div>

      {/* White-to-letters scroll reveal + flush bottom stationary masked wordmark */}
      <div
        ref={revealRef}
        className="relative m-0 w-full overflow-hidden p-0 leading-none select-none"
      >
        {/* Soft white wash that clears as you scroll into the footer */}
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            style={{ opacity: veilOpacity }}
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 w-full bg-gradient-to-b from-white via-white/80 to-transparent"
          />
        )}

        <motion.div
          style={
            prefersReduced
              ? undefined
              : { y: lettersY, opacity: lettersOpacity }
          }
          className="flex w-full items-end justify-center will-change-transform"
        >
          <svg
            role="img"
            aria-label="d0xa"
            viewBox="0 0 1000 250"
            preserveAspectRatio="xMidYMax meet"
            className="block h-auto w-full align-bottom"
          >
            <defs>
              <mask
                id="doxa-wordmark-mask"
                maskUnits="userSpaceOnUse"
                x="0"
                y="0"
                width="1000"
                height="250"
              >
                <rect x="0" y="0" width="1000" height="250" fill="black" />
                <text
                  x="500"
                  y="250"
                  textAnchor="middle"
                  fill="white"
                  fontFamily="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
                  fontSize="325"
                  fontWeight="800"
                  letterSpacing="-17"
                >
                  d0xa
                </text>
              </mask>
            </defs>

            <g mask="url(#doxa-wordmark-mask)">
              {/* Previous texture stays 100% opaque so letters never blink */}
              <image
                href={previous.imageUrl}
                x="0"
                y="0"
                width="1000"
                height="250"
                preserveAspectRatio="xMidYMid slice"
              />

              {/* Incoming texture crossfades smoothly inside the stationary mask */}
              <motion.image
                key={current.id}
                href={current.imageUrl}
                x="0"
                y="0"
                width="1000"
                height="250"
                preserveAspectRatio="xMidYMid slice"
                initial={prefersReduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35, ease: 'easeInOut' }}
              />
            </g>
          </svg>
        </motion.div>
      </div>
    </footer>
  );
}
