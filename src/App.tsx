import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AUDIENCE_QUICK_ACTIONS,
  COVERAGE_LANGUAGES,
  HERO_LANGUAGES,
  type AudienceQuickAction,
  type LanguageOption,
  type WorkflowMode,
} from './data/doxaData';
import { FloatingNav } from './components/FloatingNav';
import { CommandBar } from './components/CommandBar';
import { WorkflowOutput, type WorkflowRun } from './components/WorkflowOutput';
import { DoxaDoDontDemo } from './components/ProductDemoSection';
import { DoxaFeatureAccordion } from './components/DoxaFeatureAccordion';
import { DoxaProofSection } from './components/DoxaProofSection';
import { DoxaDifferentiationSection } from './components/DoxaDifferentiationSection';
import { DoxaMaskedFooter } from './components/DoxaMaskedFooter';
import { PageSkeleton, ScrollProgressBar, SectionReveal } from './components/ScrollEffects';

const STORAGE_RUNS_KEY = 'doxa_recent_runs_v2';
const STORAGE_LANG_KEY = 'doxa_preferred_lang_v2';

const WORKFLOW_LABELS: Record<WorkflowMode, string> = {
  general: 'Guided Response',
  'lesson-plan': 'Lesson Plan',
  'pitch-deck': 'Pitch Deck',
  translate: 'Translate & Simplify',
  'study-guide': 'Study Guide',
  'business-plan': '30-Day Plan',
  'grant-letter': 'Outreach Letter',
};

export default function App() {
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageOption>(() => {
    try {
      const savedCode = localStorage.getItem(STORAGE_LANG_KEY);
      const found = COVERAGE_LANGUAGES.find((l) => l.code === savedCode);
      return found ?? HERO_LANGUAGES[0];
    } catch {
      return HERO_LANGUAGES[0];
    }
  });

  const [prompt, setPrompt] = useState('');
  const [activeWorkflow, setActiveWorkflow] = useState<WorkflowMode>('general');
  const [activeQuickId, setActiveQuickId] = useState<string | null>(null);
  const [submittedPrompt, setSubmittedPrompt] = useState('');
  const [submittedLangLabel, setSubmittedLangLabel] = useState(selectedLanguage.native);
  const [submittedWorkflowLabel, setSubmittedWorkflowLabel] = useState(WORKFLOW_LABELS.general);
  const [output, setOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentRuns, setRecentRuns] = useState<WorkflowRun[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_RUNS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
    } catch {
      return [];
    }
  });

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const outputAnchorRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANG_KEY, selectedLanguage.code);
    } catch {
      // Ignore storage quota issues
    }
  }, [selectedLanguage]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RUNS_KEY, JSON.stringify(recentRuns.slice(0, 6)));
    } catch {
      // Ignore storage quota issues
    }
  }, [recentRuns]);

  // Global ⌘K / Ctrl+K shortcut to jump to and focus the hero command input
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => {
          textareaRef.current?.focus();
        }, 180);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  const navigateTo = useCallback((sectionId: string) => {
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(sectionId);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const executeWorkflow = useCallback(
    async (
      promptText: string,
      workflowMode: WorkflowMode,
      language: LanguageOption | 'auto'
    ) => {
      const trimmed = promptText.trim();
      if (!trimmed) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const workflowLabel = WORKFLOW_LABELS[workflowMode] ?? 'Guided Response';
      const langCode = language === 'auto' ? 'auto' : language.code;
      const langLabel = language === 'auto' ? 'Any language' : language.native;

      setSubmittedPrompt(trimmed);
      setSubmittedLangLabel(langLabel);
      setSubmittedWorkflowLabel(workflowLabel);
      setOutput('');
      setError(null);
      setIsLoading(true);

      requestAnimationFrame(() => {
        outputAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });

      let accumulated = '';

      try {
        const response = await fetch('/api/workflow/stream', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: trimmed,
            language: langCode,
            workflow: workflowMode,
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          let errMessage = 'Unable to run this workflow right now. Please try again.';
          try {
            const data = await response.json();
            if (typeof data?.error === 'string') errMessage = data.error;
          } catch {
            // Keep default message
          }
          setError(errMessage);
          setIsLoading(false);
          return;
        }

        const reader = response.body?.getReader();
        if (!reader) {
          setError('Streaming is unavailable in this browser. Please try again.');
          setIsLoading(false);
          return;
        }

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split('\n\n');
          buffer = parts.pop() ?? '';

          for (const chunk of parts) {
            const line = chunk.trim();
            if (!line.startsWith('data:')) continue;
            const jsonStr = line.slice(5).trim();
            if (!jsonStr) continue;

            try {
              const event = JSON.parse(jsonStr);
              if (event.type === 'delta' && typeof event.text === 'string') {
                accumulated += event.text;
                setOutput(accumulated);
              } else if (event.type === 'error' && typeof event.message === 'string') {
                setError(event.message);
              }
            } catch {
              // Ignore malformed partial chunk
            }
          }
        }

        if (accumulated.trim()) {
          const newRun: WorkflowRun = {
            id: `${Date.now()}`,
            prompt: trimmed,
            languageCode: langCode,
            languageLabel: langLabel,
            workflowLabel,
            output: accumulated,
            timestamp: Date.now(),
          };
          setRecentRuns((prev) => [newRun, ...prev.filter((r) => r.prompt !== trimmed)].slice(0, 6));
        }
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        setError('Connection interrupted while running the workflow. Please retry.');
      } finally {
        if (abortRef.current === controller) {
          setIsLoading(false);
        }
      }
    },
    []
  );

  const handleQuickAction = useCallback(
    (action: AudienceQuickAction) => {
      const nextPrompt = action.prompt;
      setActiveQuickId(action.id);
      setActiveWorkflow(action.workflow);
      setPrompt(nextPrompt);
      executeWorkflow(nextPrompt, action.workflow, 'auto');
    },
    [executeWorkflow]
  );

  const handleTryCapability = useCallback(
    (workflow: WorkflowMode, samplePrompt: string) => {
      setActiveWorkflow(workflow);
      setActiveQuickId(null);
      setPrompt(samplePrompt);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => {
        textareaRef.current?.focus();
        executeWorkflow(samplePrompt, workflow, 'auto');
      }, 320);
    },
    [executeWorkflow]
  );

  const handleSubmit = useCallback(() => {
    if (!prompt.trim() || isLoading) return;
    executeWorkflow(prompt, activeWorkflow, 'auto');
  }, [prompt, activeWorkflow, isLoading, executeWorkflow]);

  const handleRetry = useCallback(() => {
    if (!submittedPrompt) return;
    executeWorkflow(submittedPrompt, activeWorkflow, 'auto');
  }, [submittedPrompt, activeWorkflow, executeWorkflow]);

  const handleSelectRecent = useCallback((run: WorkflowRun) => {
    setSubmittedPrompt(run.prompt);
    setSubmittedLangLabel(run.languageLabel);
    setSubmittedWorkflowLabel(run.workflowLabel);
    setOutput(run.output);
    setError(null);
    setPrompt(run.prompt);
    const matchedLang = COVERAGE_LANGUAGES.find((l) => l.code === run.languageCode);
    if (matchedLang) setSelectedLanguage(matchedLang);
    requestAnimationFrame(() => {
      outputAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }, []);

  const handleClear = useCallback(() => {
    abortRef.current?.abort();
    setIsLoading(false);
    setOutput('');
    setError(null);
    setSubmittedPrompt('');
    setActiveQuickId(null);
  }, []);

  return (
    <div id="top" className="min-h-screen bg-white text-[#0F1115]">
      <PageSkeleton />
      <ScrollProgressBar />
      {/* Sticky Frosted-Glass Pill Navigation */}
      <FloatingNav onNavigate={navigateTo} />

      <main>
        {/* 1. HERO HEADER WITH CODED INDIGO-COBALT-TO-WHITE BACKDROP */}
        <section className="relative flex min-h-[92svh] flex-col justify-center overflow-hidden bg-[#02030A] px-5 pb-24 pt-32 sm:px-8 sm:pb-28 sm:pt-36 lg:px-10">
          {/* Pure CSS coded backdrop matching midnight → dark blue → cobalt/violet glow → bright white horizon */}
          <div className="doxa-hero-backdrop pointer-events-none z-0" aria-hidden="true">
            <div className="doxa-hero-cobalt-left" />
            <div className="doxa-hero-flare-right" />
            <div className="doxa-hero-top-pool" />
            <div className="doxa-hero-arc-glow" />
            <div className="doxa-hero-horizon" />
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white via-white/55 to-transparent" />
          </div>

          <div className="relative z-10">
            <div className="mx-auto w-full max-w-[920px] text-center">
              <h1 className="doxa-enter mx-auto max-w-[16ch] font-serif text-[clamp(2.65rem,5.4vw,4.55rem)] font-normal tracking-[-0.02em] leading-[1.08] text-white text-balance">
                AI built for how India actually works
              </h1>

              <p className="doxa-enter doxa-enter-delay-1 mx-auto mt-5 max-w-[52ch] text-[16px] sm:text-[18px] font-normal leading-[1.55] tracking-[-0.008em] text-white/84">
                Discover tools, learn fast, and run guided AI workflows in your language.
              </p>
            </div>

            <div className="mt-10 sm:mt-12">
              <CommandBar
                prompt={prompt}
                onPromptChange={(value) => {
                  setPrompt(value);
                  if (activeQuickId) setActiveQuickId(null);
                }}
                quickActions={AUDIENCE_QUICK_ACTIONS}
                activeQuickId={activeQuickId}
                onQuickAction={handleQuickAction}
                onSubmit={handleSubmit}
                isLoading={isLoading}
                textareaRef={textareaRef}
              />
            </div>

            {/* Streamed AI Workflow Output */}
            <div ref={outputAnchorRef}>
              <WorkflowOutput
                currentPrompt={submittedPrompt}
                languageLabel={submittedLangLabel}
                workflowLabel={submittedWorkflowLabel}
                output={output}
                isLoading={isLoading}
                error={error}
                recentRuns={recentRuns}
                onSelectRecent={handleSelectRecent}
                onRetry={handleRetry}
                onClear={handleClear}
              />
            </div>
          </div>
        </section>

        {/* 2. D0XA DO / DON'T WORKFLOW DEMO */}
        <SectionReveal>
          <DoxaDoDontDemo onLaunchWorkflow={handleTryCapability} />
        </SectionReveal>

        {/* 3. HORIZONTAL EXPANDING FEATURE ACCORDION */}
        <SectionReveal>
          <DoxaFeatureAccordion
            onExplore={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setTimeout(() => textareaRef.current?.focus(), 320);
            }}
          />
        </SectionReveal>

        {/* 4. RAW INPUT → REAL OUTPUT PROOF */}
        <SectionReveal>
          <DoxaProofSection />
        </SectionReveal>

        {/* 5. DIFFERENTIATION & ARCHITECTURE */}
        <SectionReveal>
          <DoxaDifferentiationSection />
        </SectionReveal>

        {/* 6. MASKED TEXTURE FOOTER */}
        <DoxaMaskedFooter />
      </main>
    </div>
  );
}
