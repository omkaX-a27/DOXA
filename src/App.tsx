import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  AUDIENCE_QUICK_ACTIONS,
  COVERAGE_LANGUAGES,
  HERO_LANGUAGES,
  SETTINGS_LANGUAGE_OPTIONS,
  STUDY_LANGUAGE_OPTIONS,
  type AppTheme,
  type AttachedFile,
  type AttachedPhoto,
  type AudienceQuickAction,
  type LanguageOption,
  type MarkWeight,
  type QuizQuestion,
  type QuizSummary,
  type StudyLanguageCode,
  type SyllabusChip,
  type WorkflowMode,
} from './data/doxaData';
import { auth, signOutUser, testFirestoreConnection } from './lib/firebase';
import { FloatingNav } from './components/FloatingNav';
import { CommandBar } from './components/CommandBar';
import { WorkflowOutput, type WorkflowRun } from './components/WorkflowOutput';
import { RevisionShelf } from './components/RevisionShelf';
import { AuthModal } from './components/AuthModal';
import { WorkspaceShell, type GreetingTurn } from './components/WorkspaceShell';
import { DoxaDoDontDemo } from './components/ProductDemoSection';
import { DoxaFeatureAccordion } from './components/DoxaFeatureAccordion';
import { DoxaProofSection } from './components/DoxaProofSection';
import { DoxaDifferentiationSection } from './components/DoxaDifferentiationSection';
import { DoxaMaskedFooter } from './components/DoxaMaskedFooter';
import { PageSkeleton, ScrollProgressBar, SectionReveal } from './components/ScrollEffects';

const STORAGE_RUNS_KEY = 'doxa_revision_shelf_v1';
const LEGACY_RUNS_KEY = 'doxa_recent_runs_v2';
const STORAGE_LANG_KEY = 'doxa_preferred_lang_v2';
const STORAGE_GUEST_RUNS_KEY = 'doxa_guest_runs_v1';
const STORAGE_DEMO_SESSION_KEY = 'doxa_demo_session_v1';
const STORAGE_THEME_KEY = 'doxa_theme_v1';
const GUEST_RUN_LIMIT = 2;
const MAX_SAVED_SHEETS = 10;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_TEXT_FILE_CHARS = 16000;
const ALLOWED_PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

const SHORT_GREETING_RE =
  /^(hi+|hey+|hello+|hola|yo|hlo+|helo+|sup|namaskar|namaste|pranam|good\s+(morning|afternoon|evening)|হ্যালো|হাই|নমস্কার|नमस्ते|नमस्कार)[!.,?🙏\s]*$/i;

function isShortGreeting(text: string): boolean {
  const cleaned = text.trim();
  if (!cleaned || cleaned.length > 32) return false;
  return SHORT_GREETING_RE.test(cleaned);
}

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

  const [theme, setTheme] = useState<AppTheme>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      return saved === 'night' ? 'night' : 'day';
    } catch {
      return 'day';
    }
  });

  const [prompt, setPrompt] = useState('');
  const [activeWorkflow, setActiveWorkflow] = useState<WorkflowMode>('study-guide');
  const [markWeight, setMarkWeight] = useState<MarkWeight>('3M');
  const [studyLanguage, setStudyLanguage] = useState<StudyLanguageCode>('auto');
  const [activeQuickId, setActiveQuickId] = useState<string | null>(null);
  const [shelfOpen, setShelfOpen] = useState(false);
  const [greetingTurn, setGreetingTurn] = useState<GreetingTurn | null>(null);

  // Auth & synced 2-run guest gate state (supports Firebase Auth + Demo testing session)
  const [user, setUser] = useState<User | null>(null);
  const [isDemoUser, setIsDemoUser] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_DEMO_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [authReady, setAuthReady] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalReason, setAuthModalReason] = useState<'manual' | 'gate'>('manual');
  const [guestRunsUsed, setGuestRunsUsed] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_GUEST_RUNS_KEY);
      const parsed = raw ? Number(raw) : 0;
      return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0;
    } catch {
      return 0;
    }
  });

  const isAuthenticated = Boolean(user || isDemoUser);

  const [submittedPrompt, setSubmittedPrompt] = useState('');
  const [submittedLangLabel, setSubmittedLangLabel] = useState('Auto');
  const [submittedWorkflow, setSubmittedWorkflow] = useState<WorkflowMode>('study-guide');
  const [submittedWorkflowLabel, setSubmittedWorkflowLabel] = useState(
    WORKFLOW_LABELS['study-guide']
  );
  const [submittedMarkWeight, setSubmittedMarkWeight] = useState<MarkWeight | undefined>('3M');
  const [submittedSourcePhotoName, setSubmittedSourcePhotoName] = useState<string | undefined>(
    undefined
  );
  const [submittedSourceFileName, setSubmittedSourceFileName] = useState<string | undefined>(
    undefined
  );
  const [activeRunId, setActiveRunId] = useState<string | null>(null);
  const [output, setOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Photo -> Revision Sheet state
  const [visionAvailable, setVisionAvailable] = useState(true);
  const [attachedPhoto, setAttachedPhoto] = useState<AttachedPhoto | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoFallbackOpen, setPhotoFallbackOpen] = useState(false);

  // File (PDF / TXT / DOCX) attachment state
  const [attachedFile, setAttachedFile] = useState<AttachedFile | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  // Quiz Me on This state
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizLanguageLabel, setQuizLanguageLabel] = useState('Auto');
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [quizSaved, setQuizSaved] = useState(false);

  const [recentRuns, setRecentRuns] = useState<WorkflowRun[]>(() => {
    try {
      const raw =
        localStorage.getItem(STORAGE_RUNS_KEY) ??
        localStorage.getItem(LEGACY_RUNS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(0, MAX_SAVED_SHEETS) : [];
    } catch {
      return [];
    }
  });

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const outputAnchorRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_GUEST_RUNS_KEY, String(guestRunsUsed));
    } catch {
      // Ignore storage quota issues
    }
  }, [guestRunsUsed]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // Ignore storage quota issues
    }
    document.documentElement.setAttribute(
      'data-theme',
      authReady && isAuthenticated ? theme : 'day'
    );
  }, [theme, authReady, isAuthenticated]);

  useEffect(() => {
    let active = true;
    fetch('/api/capabilities')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && typeof data?.visionAvailable === 'boolean') {
          setVisionAvailable(data.visionAvailable);
        }
      })
      .catch(() => {
        if (active) setVisionAvailable(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANG_KEY, selectedLanguage.code);
    } catch {
      // Ignore storage quota issues
    }
  }, [selectedLanguage]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_RUNS_KEY,
        JSON.stringify(recentRuns.slice(0, MAX_SAVED_SHEETS))
      );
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

  const resolveLanguageLabel = useCallback((code: StudyLanguageCode | string): string => {
    if (code === 'auto') return 'Any language';
    if (code === 'en') return 'English';
    const settingsOpt = SETTINGS_LANGUAGE_OPTIONS.find((o) => o.code === code);
    if (settingsOpt) return settingsOpt.label;
    const studyOpt = STUDY_LANGUAGE_OPTIONS.find((o) => o.code === code);
    if (studyOpt) return studyOpt.label;
    const covOpt = COVERAGE_LANGUAGES.find((o) => o.code === code);
    return covOpt ? covOpt.native : 'Any language';
  }, []);

  const resetQuizState = useCallback(() => {
    setQuizOpen(false);
    setQuizQuestions([]);
    setQuizAnswers({});
    setQuizError(null);
    setQuizSaved(false);
    setQuizLoading(false);
  }, []);

  const handlePhotoSelect = useCallback((file: File) => {
    setPhotoError(null);
    setPhotoFallbackOpen(false);

    if (!ALLOWED_PHOTO_TYPES.has(file.type.toLowerCase())) {
      setPhotoError('Please choose a JPEG, PNG, WebP, or GIF photo.');
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError('This photo is larger than 5 MB. Please select a smaller image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      const base64Data = commaIdx >= 0 ? result.slice(commaIdx + 1) : '';
      if (!base64Data) {
        setPhotoError('Could not read the selected photo. Please try again.');
        return;
      }

      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
      const previewUrl = URL.createObjectURL(file);
      previewUrlRef.current = previewUrl;

      setAttachedPhoto({
        id: `${Date.now()}`,
        name: file.name || 'study-photo.jpg',
        mimeType: file.type.toLowerCase(),
        sizeBytes: file.size,
        base64Data,
        previewUrl,
      });
      setActiveWorkflow('study-guide');
    };
    reader.onerror = () => {
      setPhotoError('Could not read this photo. Please try another file.');
    };
    reader.readAsDataURL(file);
  }, []);

  const handlePhotoRemove = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setAttachedPhoto(null);
    setPhotoError(null);
    setPhotoFallbackOpen(false);
  }, []);

  const handleFileSelect = useCallback((file: File) => {
    setFileError(null);
    const lowerName = (file.name || '').toLowerCase();
    const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
    const isTxt = file.type === 'text/plain' || lowerName.endsWith('.txt');
    const isDocx =
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      lowerName.endsWith('.docx');

    if (!isPdf && !isTxt && !isDocx) {
      setFileError('Please choose a PDF, TXT, or DOCX file.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setFileError('This file is larger than 5 MB. Please choose a smaller document.');
      return;
    }

    if (isDocx) {
      setAttachedFile({
        id: `${Date.now()}`,
        name: file.name || 'document.docx',
        kind: 'docx',
        mimeType: file.type || 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        sizeBytes: file.size,
      });
      return;
    }

    if (isTxt) {
      file
        .text()
        .then((text) => {
          const trimmed = text.trim();
          if (!trimmed) {
            setFileError('This text file appears to be empty.');
            return;
          }
          setAttachedFile({
            id: `${Date.now()}`,
            name: file.name || 'notes.txt',
            kind: 'txt',
            mimeType: 'text/plain',
            sizeBytes: file.size,
            textContent: trimmed.slice(0, MAX_TEXT_FILE_CHARS),
          });
          setActiveWorkflow('study-guide');
        })
        .catch(() => {
          setFileError('Could not read this text file. Please try another file.');
        });
      return;
    }

    // PDF -> base64
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      const base64Data = commaIdx >= 0 ? result.slice(commaIdx + 1) : '';
      if (!base64Data) {
        setFileError('Could not read the selected PDF. Please try again.');
        return;
      }
      setAttachedFile({
        id: `${Date.now()}`,
        name: file.name || 'document.pdf',
        kind: 'pdf',
        mimeType: 'application/pdf',
        sizeBytes: file.size,
        base64Data,
      });
      setActiveWorkflow('study-guide');
    };
    reader.onerror = () => {
      setFileError('Could not read this PDF file. Please try another document.');
    };
    reader.readAsDataURL(file);
  }, []);

  const handleFileRemove = useCallback(() => {
    setAttachedFile(null);
    setFileError(null);
  }, []);

  const executeWorkflow = useCallback(
    async (
      promptText: string,
      workflowMode: WorkflowMode,
      languageCode: StudyLanguageCode,
      weight: MarkWeight,
      photo: AttachedPhoto | null = null,
      file: AttachedFile | null = null
    ) => {
      const trimmed = promptText.trim();
      const sendImage = Boolean(photo && visionAvailable && !photoFallbackOpen);
      const sendPdf = Boolean(file && file.kind === 'pdf' && file.base64Data);
      const sendTxt = Boolean(file && file.kind === 'txt' && file.textContent);
      if (!trimmed && !sendImage && !sendPdf && !sendTxt) return;

      // Conversational greeting flow in the logged-in workspace (avoid forcing a heavy study sheet)
      if (isAuthenticated && !sendImage && !sendPdf && !sendTxt && isShortGreeting(trimmed)) {
        abortRef.current?.abort();
        setIsLoading(false);
        setOutput('');
        setError(null);
        setSubmittedPrompt('');
        setSubmittedSourcePhotoName(undefined);
        setSubmittedSourceFileName(undefined);
        setActiveRunId(null);
        resetQuizState();

        const rawFirst = (user?.displayName || '').trim().split(/\s+/)[0] || '';
        const friendlyName =
          rawFirst && rawFirst.toLowerCase() !== 'demo' ? rawFirst : 'there';

        setGreetingTurn({
          userText: trimmed,
          replyText: `Hey ${friendlyName}! What are we revising today?`,
        });
        setPrompt('');
        return;
      }

      // Enforce synced 2-run guest gate while logged out
      if (!isAuthenticated && guestRunsUsed >= GUEST_RUN_LIMIT) {
        setAuthModalReason('gate');
        setAuthModalOpen(true);
        return;
      }

      setGreetingTurn(null);
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const workflowLabel = WORKFLOW_LABELS[workflowMode] ?? 'Guided Response';
      const langLabel = resolveLanguageLabel(languageCode);
      const effectiveMarkWeight = workflowMode === 'study-guide' ? weight : undefined;
      const displayPrompt =
        trimmed ||
        (photo
          ? `Revision sheet from uploaded photo: ${photo.name}`
          : file
            ? `Revision sheet from attached file: ${file.name}`
            : '');

      setSubmittedPrompt(displayPrompt);
      setSubmittedLangLabel(langLabel);
      setSubmittedWorkflow(workflowMode);
      setSubmittedWorkflowLabel(workflowLabel);
      setSubmittedMarkWeight(effectiveMarkWeight);
      setSubmittedSourcePhotoName(sendImage ? photo?.name : undefined);
      setSubmittedSourceFileName(sendPdf || sendTxt ? file?.name : undefined);
      setActiveRunId(null);
      setOutput('');
      setError(null);
      setIsLoading(true);
      resetQuizState();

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
            language: languageCode,
            workflow: workflowMode,
            markWeight: effectiveMarkWeight,
            image:
              sendImage && photo
                ? { mimeType: photo.mimeType, data: photo.base64Data }
                : undefined,
            document:
              sendPdf && file?.base64Data
                ? { name: file.name, mimeType: 'application/pdf', data: file.base64Data }
                : undefined,
            textAttachment:
              sendTxt && file?.textContent
                ? { name: file.name, content: file.textContent }
                : undefined,
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          let errMessage = 'Unable to run this workflow right now. Please try again.';
          let shouldFallback = false;
          try {
            const data = await response.json();
            if (typeof data?.error === 'string') errMessage = data.error;
            if (data?.fallbackMode) shouldFallback = true;
          } catch {
            // Keep default message
          }
          if (shouldFallback) {
            setPhotoFallbackOpen(true);
            setVisionAvailable(false);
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
                if (event.fallbackMode) setPhotoFallbackOpen(true);
              }
            } catch {
              // Ignore malformed partial chunk
            }
          }
        }

        if (accumulated.trim()) {
          const runId = `${Date.now()}`;
          const firstLine = displayPrompt.split('\n')[0].trim();
          const title = firstLine.length > 68 ? `${firstLine.slice(0, 65)}…` : firstLine;
          const newRun: WorkflowRun = {
            id: runId,
            title,
            prompt: displayPrompt,
            workflow: workflowMode,
            markWeight: effectiveMarkWeight,
            languageCode,
            languageLabel: langLabel,
            workflowLabel,
            sourcePhotoName: sendImage ? photo?.name : undefined,
            sourceFileName: sendPdf || sendTxt ? file?.name : undefined,
            output: accumulated,
            timestamp: Date.now(),
          };
          setActiveRunId(runId);
          setRecentRuns((prev) =>
            [
              newRun,
              ...prev.filter(
                (r) =>
                  !(
                    r.prompt === displayPrompt &&
                    r.languageCode === languageCode &&
                    r.markWeight === effectiveMarkWeight &&
                    !sendImage &&
                    !sendPdf &&
                    !sendTxt
                  )
              ),
            ].slice(0, MAX_SAVED_SHEETS)
          );
          if (!isAuthenticated) {
            setGuestRunsUsed((prev) => prev + 1);
          }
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
    [
      resolveLanguageLabel,
      visionAvailable,
      photoFallbackOpen,
      resetQuizState,
      isAuthenticated,
      guestRunsUsed,
      user,
    ]
  );

  const generateQuiz = useCallback(async () => {
    if (!output.trim()) return;
    setQuizOpen(true);
    setQuizLoading(true);
    setQuizError(null);
    setQuizAnswers({});
    setQuizSaved(false);
    setQuizLanguageLabel(resolveLanguageLabel(studyLanguage));

    try {
      const response = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notes: output,
          language: studyLanguage,
          markWeight: submittedMarkWeight ?? markWeight,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !Array.isArray(data?.questions)) {
        setQuizError(
          typeof data?.error === 'string'
            ? data.error
            : 'Unable to build practice questions from these notes. Please retry.'
        );
        return;
      }
      setQuizQuestions(data.questions);
      if (typeof data?.languageLabel === 'string') {
        setQuizLanguageLabel(
          data.languageLabel === 'Auto-detect'
            ? resolveLanguageLabel(studyLanguage)
            : data.languageLabel
        );
      }
    } catch {
      setQuizError('Connection interrupted while generating the quiz. Please try again.');
    } finally {
      setQuizLoading(false);
    }
  }, [output, studyLanguage, submittedMarkWeight, markWeight, resolveLanguageLabel]);

  const handleToggleQuiz = useCallback(() => {
    if (quizOpen) {
      setQuizOpen(false);
      return;
    }
    if (quizQuestions.length > 0 && !quizError) {
      setQuizOpen(true);
      return;
    }
    generateQuiz();
  }, [quizOpen, quizQuestions.length, quizError, generateQuiz]);

  const handleSelectQuizAnswer = useCallback((questionId: string, optionIndex: number) => {
    setQuizAnswers((prev) => {
      if (prev[questionId] !== undefined) return prev;
      return { ...prev, [questionId]: optionIndex };
    });
    setQuizSaved(false);
  }, []);

  const handleSaveQuizSummary = useCallback(() => {
    if (quizQuestions.length === 0) return;
    const score = quizQuestions.filter(
      (q) => quizAnswers[q.id] !== undefined && quizAnswers[q.id] === q.correctIndex
    ).length;
    const summary: QuizSummary = {
      completedAt: Date.now(),
      score,
      total: quizQuestions.length,
      languageLabel: quizLanguageLabel,
      questions: quizQuestions,
      answers: quizAnswers,
    };

    const hasExisting = activeRunId && recentRuns.some((r) => r.id === activeRunId);
    const targetId = hasExisting ? activeRunId : `${Date.now()}`;
    if (!hasExisting) {
      setActiveRunId(targetId);
    }

    setRecentRuns((prev) => {
      if (prev.some((r) => r.id === targetId)) {
        return prev.map((r) => (r.id === targetId ? { ...r, quizSummary: summary } : r));
      }
      const firstLine = submittedPrompt.split('\n')[0].trim() || submittedWorkflowLabel;
      const newRun: WorkflowRun = {
        id: targetId,
        title: firstLine.length > 68 ? `${firstLine.slice(0, 65)}…` : firstLine,
        prompt: submittedPrompt,
        workflow: submittedWorkflow,
        markWeight: submittedMarkWeight,
        languageCode: studyLanguage,
        languageLabel: submittedLangLabel,
        workflowLabel: submittedWorkflowLabel,
        sourcePhotoName: submittedSourcePhotoName,
        sourceFileName: submittedSourceFileName,
        quizSummary: summary,
        output,
        timestamp: Date.now(),
      };
      return [newRun, ...prev].slice(0, MAX_SAVED_SHEETS);
    });

    setQuizSaved(true);
  }, [
    quizQuestions,
    quizAnswers,
    quizLanguageLabel,
    activeRunId,
    recentRuns,
    submittedPrompt,
    submittedWorkflow,
    submittedWorkflowLabel,
    submittedMarkWeight,
    submittedLangLabel,
    submittedSourcePhotoName,
    submittedSourceFileName,
    studyLanguage,
    output,
  ]);

  const handleQuickAction = useCallback(
    (action: AudienceQuickAction) => {
      const nextPrompt = action.prompt;
      setActiveQuickId(action.id);
      setActiveWorkflow(action.workflow);
      setPrompt(nextPrompt);
      executeWorkflow(nextPrompt, action.workflow, studyLanguage, markWeight, null, null);
    },
    [executeWorkflow, studyLanguage, markWeight]
  );

  const handleSelectSyllabusChip = useCallback((chip: SyllabusChip) => {
    setActiveWorkflow('study-guide');
    setActiveQuickId(null);
    setPrompt(chip.prompt);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  }, []);

  const handleTryCapability = useCallback(
    (workflow: WorkflowMode, samplePrompt: string) => {
      setActiveWorkflow(workflow);
      setActiveQuickId(null);
      setPrompt(samplePrompt);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => {
        textareaRef.current?.focus();
        executeWorkflow(samplePrompt, workflow, studyLanguage, markWeight, null, null);
      }, 320);
    },
    [executeWorkflow, studyLanguage, markWeight]
  );

  const handleSubmit = useCallback(() => {
    const canSend = Boolean(
      prompt.trim() ||
        (attachedPhoto && visionAvailable && !photoFallbackOpen) ||
        (attachedFile && attachedFile.kind !== 'docx')
    );
    if (!canSend || isLoading) return;
    executeWorkflow(
      prompt,
      activeWorkflow,
      studyLanguage,
      markWeight,
      attachedPhoto,
      attachedFile
    );
  }, [
    prompt,
    attachedPhoto,
    attachedFile,
    visionAvailable,
    photoFallbackOpen,
    activeWorkflow,
    studyLanguage,
    markWeight,
    isLoading,
    executeWorkflow,
  ]);

  const handleRetry = useCallback(() => {
    if (!submittedPrompt && !attachedPhoto && !attachedFile) return;
    executeWorkflow(
      submittedPrompt,
      submittedWorkflow,
      studyLanguage,
      submittedMarkWeight ?? markWeight,
      attachedPhoto,
      attachedFile
    );
  }, [
    submittedPrompt,
    submittedWorkflow,
    studyLanguage,
    submittedMarkWeight,
    markWeight,
    attachedPhoto,
    attachedFile,
    executeWorkflow,
  ]);

  const handleSelectRecent = useCallback(
    (run: WorkflowRun) => {
      setActiveRunId(run.id);
      setSubmittedPrompt(run.prompt);
      setSubmittedLangLabel(run.languageLabel);
      setSubmittedWorkflowLabel(run.workflowLabel);
      setSubmittedSourcePhotoName(run.sourcePhotoName);
      setSubmittedSourceFileName(run.sourceFileName);
      if (run.workflow) {
        setActiveWorkflow(run.workflow);
        setSubmittedWorkflow(run.workflow);
      }
      if (run.markWeight) {
        setMarkWeight(run.markWeight);
        setSubmittedMarkWeight(run.markWeight);
      } else {
        setSubmittedMarkWeight(undefined);
      }
      if (
        run.languageCode === 'auto' ||
        run.languageCode === 'en' ||
        run.languageCode === 'bn' ||
        run.languageCode === 'bilingual'
      ) {
        setStudyLanguage(run.languageCode);
      }
      setOutput(run.output);
      setError(null);
      setGreetingTurn(null);
      setPrompt(run.prompt);
      const matchedLang = COVERAGE_LANGUAGES.find((l) => l.code === run.languageCode);
      if (matchedLang) setSelectedLanguage(matchedLang);

      if (run.quizSummary) {
        setQuizQuestions(run.quizSummary.questions);
        setQuizAnswers(run.quizSummary.answers);
        setQuizLanguageLabel(run.quizSummary.languageLabel);
        setQuizError(null);
        setQuizLoading(false);
        setQuizSaved(true);
        setQuizOpen(false);
      } else {
        resetQuizState();
      }

      requestAnimationFrame(() => {
        outputAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    },
    [resetQuizState]
  );

  const handleDeleteRun = useCallback(
    (id: string) => {
      setRecentRuns((prev) => prev.filter((r) => r.id !== id));
      if (activeRunId === id) setActiveRunId(null);
    },
    [activeRunId]
  );

  const handleClearShelf = useCallback(() => {
    setRecentRuns([]);
    setActiveRunId(null);
  }, []);

  const handleClear = useCallback(() => {
    abortRef.current?.abort();
    setIsLoading(false);
    setOutput('');
    setError(null);
    setGreetingTurn(null);
    setSubmittedPrompt('');
    setSubmittedSourcePhotoName(undefined);
    setSubmittedSourceFileName(undefined);
    setActiveRunId(null);
    setActiveQuickId(null);
    resetQuizState();
  }, [resetQuizState]);

  const handleNewChat = useCallback(() => {
    handleClear();
    setPrompt('');
    handlePhotoRemove();
    handleFileRemove();
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  }, [handleClear, handlePhotoRemove, handleFileRemove]);

  const handleSelectGreetingAction = useCallback(
    (workflow: WorkflowMode, starterPrompt: string, weight?: MarkWeight) => {
      const nextWeight = weight ?? markWeight;
      setActiveWorkflow(workflow);
      setMarkWeight(nextWeight);
      setGreetingTurn(null);
      setPrompt(starterPrompt);
      executeWorkflow(starterPrompt, workflow, studyLanguage, nextWeight, null, null);
    },
    [executeWorkflow, studyLanguage, markWeight]
  );

  const handleOpenAuth = useCallback(() => {
    setAuthModalReason('manual');
    setAuthModalOpen(true);
  }, []);

  const handleContinueAsDemo = useCallback(() => {
    setIsDemoUser(true);
    try {
      localStorage.setItem(STORAGE_DEMO_SESSION_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
    setAuthModalOpen(false);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  }, []);

  const handleLogout = useCallback(async () => {
    await signOutUser();
    setUser(null);
    setIsDemoUser(false);
    setGreetingTurn(null);
    try {
      localStorage.removeItem(STORAGE_DEMO_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
    // Keep Saved Sheets in localStorage completely intact
  }, []);

  const workspaceDisplayName = user?.displayName || (isDemoUser ? 'Demo Learner' : 'D0XA Learner');
  const workspaceEmail = user?.email || (isDemoUser ? 'demo@d0xaai.in' : '');

  if (authReady && isAuthenticated) {
    return (
      <>
        <WorkspaceShell
          theme={theme}
          onThemeChange={setTheme}
          displayName={workspaceDisplayName}
          email={workspaceEmail}
          photoURL={user?.photoURL}
          isDemo={!user && isDemoUser}
          prompt={prompt}
          onPromptChange={(value) => {
            setPrompt(value);
            if (activeQuickId) setActiveQuickId(null);
          }}
          activeWorkflow={activeWorkflow}
          onWorkflowChange={setActiveWorkflow}
          markWeight={markWeight}
          onMarkWeightChange={setMarkWeight}
          studyLanguage={studyLanguage}
          onStudyLanguageChange={setStudyLanguage}
          onSelectSyllabusChip={handleSelectSyllabusChip}
          greetingTurn={greetingTurn}
          onSelectGreetingAction={handleSelectGreetingAction}
          attachedPhoto={attachedPhoto}
          onPhotoSelect={handlePhotoSelect}
          onPhotoRemove={handlePhotoRemove}
          photoError={photoError}
          visionAvailable={visionAvailable}
          photoFallbackOpen={photoFallbackOpen}
          onTogglePhotoFallback={setPhotoFallbackOpen}
          attachedFile={attachedFile}
          onFileSelect={handleFileSelect}
          onFileRemove={handleFileRemove}
          fileError={fileError}
          recentRuns={recentRuns}
          activeRunId={activeRunId}
          onSelectRun={handleSelectRecent}
          onDeleteRun={handleDeleteRun}
          onNewChat={handleNewChat}
          onOpenShelf={() => setShelfOpen(true)}
          onLogout={handleLogout}
          onSubmit={handleSubmit}
          submittedPrompt={submittedPrompt}
          submittedLangLabel={submittedLangLabel}
          submittedWorkflowLabel={submittedWorkflowLabel}
          submittedMarkWeight={submittedMarkWeight}
          submittedSourcePhotoName={submittedSourcePhotoName}
          submittedSourceFileName={submittedSourceFileName}
          output={output}
          isLoading={isLoading}
          error={error}
          quizOpen={quizOpen}
          quizQuestions={quizQuestions}
          quizAnswers={quizAnswers}
          quizLanguageLabel={quizLanguageLabel}
          quizLoading={quizLoading}
          quizError={quizError}
          quizSaved={quizSaved}
          onToggleQuiz={handleToggleQuiz}
          onSelectQuizAnswer={handleSelectQuizAnswer}
          onRetryQuiz={generateQuiz}
          onSaveQuizSummary={handleSaveQuizSummary}
          onCloseQuiz={() => setQuizOpen(false)}
          onRetry={handleRetry}
          textareaRef={textareaRef}
        />

        <RevisionShelf
          open={shelfOpen}
          theme={theme}
          onClose={() => setShelfOpen(false)}
          sheets={recentRuns}
          onSelect={handleSelectRecent}
          onDelete={handleDeleteRun}
          onClearAll={handleClearShelf}
        />

        <AuthModal
          open={authModalOpen}
          reason={authModalReason}
          user={user}
          isDemoUser={isDemoUser}
          guestRunsUsed={guestRunsUsed}
          guestRunLimit={GUEST_RUN_LIMIT}
          savedCount={recentRuns.length}
          onClose={() => setAuthModalOpen(false)}
          onContinueAsGuest={() => {
            textareaRef.current?.focus();
          }}
          onContinueAsDemo={handleContinueAsDemo}
          onOpenShelf={() => setShelfOpen(true)}
          onLogout={handleLogout}
        />
      </>
    );
  }

  return (
    <div id="top" className="min-h-screen bg-white text-[#0F1115]">
      <div className="print:hidden">
        <PageSkeleton />
        <ScrollProgressBar />
        {/* Sticky Frosted-Glass Pill Navigation */}
        <FloatingNav
          onNavigate={navigateTo}
          user={user}
          authReady={authReady}
          onOpenAuth={handleOpenAuth}
          onLogout={handleLogout}
        />
      </div>

      <main>
        {/* 1. HERO HEADER WITH CODED INDIGO-COBALT-TO-WHITE BACKDROP */}
        <section className="relative flex min-h-[92svh] flex-col justify-center overflow-hidden bg-[#02030A] px-5 pb-24 pt-32 sm:px-8 sm:pb-28 sm:pt-36 lg:px-10 print:block print:min-h-0 print:overflow-visible print:bg-white print:p-0">
          {/* Pure CSS coded backdrop matching midnight → dark blue → cobalt/violet glow → bright white horizon */}
          <div className="doxa-hero-backdrop pointer-events-none z-0 print:hidden" aria-hidden="true">
            <div className="doxa-hero-cobalt-left" />
            <div className="doxa-hero-flare-right" />
            <div className="doxa-hero-top-pool" />
            <div className="doxa-hero-arc-glow" />
            <div className="doxa-hero-horizon" />
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white via-white/55 to-transparent" />
          </div>

          <div className="relative z-10">
            <div className="mx-auto w-full max-w-[920px] text-center print:hidden">
              <h1 className="doxa-enter mx-auto max-w-[16ch] font-serif text-[clamp(2.65rem,5.4vw,4.55rem)] font-normal tracking-[-0.02em] leading-[1.08] text-white text-balance">
                AI built for how India actually works
              </h1>

              <p className="doxa-enter doxa-enter-delay-1 mx-auto mt-5 max-w-[52ch] text-[16px] sm:text-[18px] font-normal leading-[1.55] tracking-[-0.008em] text-white/84">
                Discover tools, learn fast, and run guided AI workflows in your language.
              </p>
            </div>

            <div className="mt-10 sm:mt-12 print:hidden">
              <CommandBar
                prompt={prompt}
                onPromptChange={(value) => {
                  setPrompt(value);
                  if (activeQuickId) setActiveQuickId(null);
                }}
                quickActions={AUDIENCE_QUICK_ACTIONS}
                activeQuickId={activeQuickId}
                onQuickAction={handleQuickAction}
                activeWorkflow={activeWorkflow}
                onWorkflowChange={setActiveWorkflow}
                markWeight={markWeight}
                onMarkWeightChange={setMarkWeight}
                studyLanguage={studyLanguage}
                onStudyLanguageChange={setStudyLanguage}
                onSelectSyllabusChip={handleSelectSyllabusChip}
                attachedPhoto={attachedPhoto}
                onPhotoSelect={handlePhotoSelect}
                onPhotoRemove={handlePhotoRemove}
                photoError={photoError}
                visionAvailable={visionAvailable}
                photoFallbackOpen={photoFallbackOpen}
                onTogglePhotoFallback={setPhotoFallbackOpen}
                attachedFile={attachedFile}
                onFileSelect={handleFileSelect}
                onFileRemove={handleFileRemove}
                fileError={fileError}
                savedCount={recentRuns.length}
                onOpenShelf={() => setShelfOpen(true)}
                user={user}
                authReady={authReady}
                guestRunsUsed={guestRunsUsed}
                guestRunLimit={GUEST_RUN_LIMIT}
                onOpenAuth={handleOpenAuth}
                onLogout={handleLogout}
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
                markWeight={submittedMarkWeight}
                sourcePhotoName={submittedSourcePhotoName}
                sourceFileName={submittedSourceFileName}
                output={output}
                isLoading={isLoading}
                error={error}
                recentRuns={recentRuns}
                quizOpen={quizOpen}
                quizQuestions={quizQuestions}
                quizAnswers={quizAnswers}
                quizLanguageLabel={quizLanguageLabel}
                quizLoading={quizLoading}
                quizError={quizError}
                quizSaved={quizSaved}
                onToggleQuiz={handleToggleQuiz}
                onSelectQuizAnswer={handleSelectQuizAnswer}
                onRetryQuiz={generateQuiz}
                onSaveQuizSummary={handleSaveQuizSummary}
                onCloseQuiz={() => setQuizOpen(false)}
                onSelectRecent={handleSelectRecent}
                onOpenShelf={() => setShelfOpen(true)}
                onRetry={handleRetry}
                onClear={handleClear}
              />
            </div>
          </div>
        </section>

        <div className="print:hidden">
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
        </div>
      </main>

      <RevisionShelf
        open={shelfOpen}
        onClose={() => setShelfOpen(false)}
        sheets={recentRuns}
        onSelect={handleSelectRecent}
        onDelete={handleDeleteRun}
        onClearAll={handleClearShelf}
      />

      <AuthModal
        open={authModalOpen}
        reason={authModalReason}
        user={user}
        isDemoUser={isDemoUser}
        guestRunsUsed={guestRunsUsed}
        guestRunLimit={GUEST_RUN_LIMIT}
        savedCount={recentRuns.length}
        onClose={() => setAuthModalOpen(false)}
        onContinueAsGuest={() => {
          textareaRef.current?.focus();
        }}
        onContinueAsDemo={handleContinueAsDemo}
        onOpenShelf={() => setShelfOpen(true)}
        onLogout={handleLogout}
      />
    </div>
  );
}
