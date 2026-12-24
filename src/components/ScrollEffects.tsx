import { useEffect, useState, type ReactNode } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion';

export function ScrollProgressBar() {
  const prefersReduced = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  if (prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] bg-gradient-to-r from-[#246BFD] via-[#818CF8] to-[#EC4899]"
    />
  );
}

interface SectionRevealProps {
  children: ReactNode;
  delay?: number;
}

export function SectionReveal({ children, delay = 0 }: SectionRevealProps) {
  const prefersReduced = useReducedMotion() ?? false;

  if (prefersReduced) {
    return <>{children}</>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.68,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="will-change-transform"
    >
      {children}
    </motion.div>
  );
}

export function PageSkeleton() {
  const prefersReduced = useReducedMotion() ?? false;
  const [visible, setVisible] = useState(!prefersReduced);

  useEffect(() => {
    if (prefersReduced) {
      setVisible(false);
      return;
    }

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      setVisible(false);
    };

    // Hide cleanly once fonts settle or after a short ceiling so load always feels crisp
    const maxTimer = window.setTimeout(finish, 720);
    const minPromise = new Promise<void>((resolve) => window.setTimeout(resolve, 420));
    const fontPromise =
      'fonts' in document
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();

    Promise.all([minPromise, fontPromise]).then(finish);

    return () => {
      done = true;
      window.clearTimeout(maxTimer);
    };
  }, [prefersReduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="doxa-page-skeleton"
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col overflow-hidden bg-white"
        >
          {/* Floating pill nav skeleton */}
          <div className="flex justify-center px-4 pt-4 sm:pt-5">
            <div className="flex h-12 w-full max-w-[540px] items-center justify-between rounded-full border border-black/[0.06] bg-white/80 px-5 shadow-sm backdrop-blur-md">
              <div className="doxa-shimmer h-3.5 w-14 rounded-full" />
              <div className="hidden items-center gap-5 sm:flex">
                <div className="doxa-shimmer h-3 w-14 rounded-full" />
                <div className="doxa-shimmer h-3 w-14 rounded-full" />
                <div className="doxa-shimmer h-3 w-16 rounded-full" />
              </div>
              <div className="doxa-shimmer h-7 w-7 rounded-full" />
            </div>
          </div>

          {/* Hero skeleton silhouette matching midnight-cobalt-white backdrop */}
          <div className="relative -mt-16 flex min-h-[86svh] flex-col items-center justify-center px-5 pt-28 pb-20">
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, #040818 0%, #091d5c 45%, #2f6bff 72%, #dce8ff 90%, #ffffff 100%)',
              }}
            />
            <div className="relative z-10 flex w-full max-w-[760px] flex-col items-center">
              <div className="doxa-shimmer-dark h-11 w-[78%] max-w-[520px] rounded-2xl sm:h-14" />
              <div className="doxa-shimmer-dark mt-3 h-11 w-[62%] max-w-[410px] rounded-2xl sm:h-14" />
              <div className="doxa-shimmer-dark mt-6 h-4 w-[70%] max-w-[420px] rounded-full" />

              {/* Command bar skeleton */}
              <div className="mt-10 w-full max-w-[680px] rounded-[26px] border border-white/25 bg-white/95 p-4 shadow-[0_24px_60px_-20px_rgba(15,17,21,0.28)]">
                <div className="doxa-shimmer h-12 w-full rounded-xl" />
                <div className="mt-4 flex items-center justify-between">
                  <div className="doxa-shimmer h-6 w-20 rounded-md" />
                  <div className="doxa-shimmer h-9 w-24 rounded-full" />
                </div>
              </div>

              {/* Quick-action pill skeletons */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <div className="doxa-shimmer h-8 w-24 rounded-full" />
                <div className="doxa-shimmer h-8 w-24 rounded-full" />
                <div className="doxa-shimmer h-8 w-28 rounded-full" />
                <div className="doxa-shimmer h-8 w-28 rounded-full" />
              </div>
            </div>
          </div>

          {/* Below-the-fold white section hint */}
          <div className="mx-auto flex w-full max-w-2xl flex-col items-center px-5 pt-6">
            <div className="doxa-shimmer h-7 w-56 rounded-full" />
            <div className="mt-4 flex gap-2">
              <div className="doxa-shimmer h-8 w-28 rounded-full" />
              <div className="doxa-shimmer h-8 w-28 rounded-full" />
              <div className="doxa-shimmer h-8 w-28 rounded-full" />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
