export interface LanguageOption {
  code: 'en' | 'hi' | 'bn' | 'ta' | 'mr' | 'te';
  short: string;
  label: string;
  native: string;
  readiness: number;
}

export type WorkflowMode =
  | 'general'
  | 'lesson-plan'
  | 'pitch-deck'
  | 'translate'
  | 'study-guide'
  | 'business-plan'
  | 'grant-letter';

export interface AudienceQuickAction {
  id: string;
  label: string;
  workflow: WorkflowMode;
  prompt: string;
}

export type MarkWeight = '2M' | '3M' | '5M';

export const MARK_WEIGHTS: {
  value: MarkWeight;
  label: string;
  badge: string;
  hint: string;
}[] = [
  { value: '2M', label: '2M', badge: '2-Mark Format', hint: '2-line definition + key terms' },
  { value: '3M', label: '3M', badge: '3-Mark Format', hint: '3–4 bullets + formula/rule' },
  { value: '5M', label: '5M', badge: '5-Mark Format', hint: 'Intro, 4–5 points, cue, conclusion' },
];

export const STUDY_LANGUAGE_OPTIONS = [
  { code: 'auto' as const, label: 'Auto' },
  { code: 'bn' as const, label: 'বাংলা' },
  { code: 'bilingual' as const, label: 'BN + EN' },
];

export type StudyLanguageCode = (typeof STUDY_LANGUAGE_OPTIONS)[number]['code'] | 'en';

export const SETTINGS_LANGUAGE_OPTIONS: {
  code: StudyLanguageCode;
  label: string;
  hint: string;
}[] = [
  { code: 'en', label: 'English', hint: 'Clear Indian English' },
  { code: 'bn', label: 'বাংলা', hint: 'Natural Bengali script' },
  { code: 'bilingual', label: 'Bilingual', hint: 'BN + EN exam keywords' },
  { code: 'auto', label: 'Auto', hint: 'Match input language' },
];

export interface UserPreferences {
  defaultLanguage: StudyLanguageCode;
  defaultMarkWeight: MarkWeight;
}

export type AppTheme = 'day' | 'night';

export interface SyllabusChip {
  id: string;
  label: string;
  prompt: string;
}

export const SYLLABUS_CHIPS: SyllabusChip[] = [
  {
    id: 'lens-formula',
    label: 'Lens Formula',
    prompt: 'Explain the lens formula (1/f = 1/v − 1/u) and sign convention for convex lenses.',
  },
  {
    id: 'quadratic-roots',
    label: 'Quadratic Roots',
    prompt: 'Explain the nature of roots of a quadratic equation using the discriminant (b² − 4ac).',
  },
  {
    id: 'photosynthesis',
    label: 'Photosynthesis',
    prompt: 'Explain the process of photosynthesis, including light-dependent and light-independent stages.',
  },
  {
    id: 'swadeshi-movement',
    label: 'Swadeshi Movement',
    prompt: 'Explain the causes, key features, and historical impact of the Swadeshi Movement in Bengal.',
  },
];

export interface AttachedPhoto {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  base64Data: string;
  previewUrl: string;
}

export interface AttachedFile {
  id: string;
  name: string;
  kind: 'pdf' | 'txt' | 'docx';
  mimeType: string;
  sizeBytes: number;
  base64Data?: string;
  textContent?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceCue?: string;
}

export interface QuizSummary {
  completedAt: number;
  score: number;
  total: number;
  languageLabel: string;
  questions: QuizQuestion[];
  answers: Record<string, number>;
}

export interface EngineCapability {
  id: string;
  title: string;
  summary: string;
  workflow: WorkflowMode;
  samplePrompt: string;
  tag: string;
  languageLabel: string;
  steps: {
    step: string;
    detail: string;
    state: 'done' | 'active';
  }[];
  previewOutput: {
    heading: string;
    lines: string[];
    footerMeta: string;
  };
}

export interface TimeSavedPoint {
  task: string;
  manualMinutes: number;
  doxaMinutes: number;
}

export const HERO_LANGUAGES: LanguageOption[] = [
  { code: 'en', short: 'EN', label: 'English', native: 'English', readiness: 99 },
  { code: 'hi', short: 'HI', label: 'Hindi', native: 'हिन्दी', readiness: 96 },
  { code: 'bn', short: 'BN', label: 'Bengali', native: 'বাংলা', readiness: 92 },
  { code: 'ta', short: 'TA', label: 'Tamil', native: 'தமிழ்', readiness: 90 },
  { code: 'mr', short: 'MR', label: 'Marathi', native: 'मराठी', readiness: 89 },
];

export const COVERAGE_LANGUAGES: LanguageOption[] = [
  { code: 'en', short: 'EN', label: 'English', native: 'English', readiness: 99 },
  { code: 'hi', short: 'HI', label: 'Hindi', native: 'हिन्दी', readiness: 96 },
  { code: 'bn', short: 'BN', label: 'Bengali', native: 'বাংলা', readiness: 92 },
  { code: 'ta', short: 'TA', label: 'Tamil', native: 'தமிழ்', readiness: 90 },
  { code: 'mr', short: 'MR', label: 'Marathi', native: 'मराठी', readiness: 89 },
  { code: 'te', short: 'TE', label: 'Telugu', native: 'తెలుగు', readiness: 86 },
];

export const CYCLING_PLACEHOLDERS = [
  'Write in Marathi',
  'Make a PDF in Bengali',
  'Simplify a bank notice in Tamil',
  'Draft a pitch deck in Hindi',
];

export const AUDIENCE_QUICK_ACTIONS: AudienceQuickAction[] = [
  {
    id: 'students',
    label: 'Students',
    workflow: 'study-guide',
    prompt:
      'Break down photosynthesis and cellular respiration with a clear everyday analogy, 3 exam-ready practice questions, and common mistakes to avoid.',
  },
  {
    id: 'educators',
    label: 'Educators',
    workflow: 'lesson-plan',
    prompt:
      'Create a 45-minute Class 9 lesson plan on renewable solar energy with a low-cost classroom activity and 3 short assessment questions.',
  },
  {
    id: 'entrepreneurs',
    label: 'Entrepreneurs',
    workflow: 'business-plan',
    prompt:
      'Draft a grounded 30-day execution plan for a regional millet snack brand launching direct WhatsApp catalog orders in tier-2 towns.',
  },
  {
    id: 'everyday',
    label: 'Everyday Tasks',
    workflow: 'translate',
    prompt:
      'Translate and simplify this notice: "Applicants seeking micro-enterprise credit guarantee must furnish an Udyam registration certificate and 12-month bank turnover statement prior to district review."',
  },
];

export const ENGINE_CAPABILITIES: EngineCapability[] = [
  {
    id: 'guided-workflows',
    title: 'Guided Workflows',
    summary: 'Structured multi-step templates that turn rough intent into ready-to-use lesson plans, study guides, and business outlines.',
    workflow: 'lesson-plan',
    samplePrompt:
      'Design a 45-minute Class 10 lesson plan on electricity and Ohm’s law with a simple household circuit demo and 3 quiz questions.',
    tag: 'WORKFLOW · EDUCATOR',
    languageLabel: 'Hindi · EN',
    steps: [
      { step: '01', detail: 'Parse grade level, curriculum board, and language register', state: 'done' },
      { step: '02', detail: 'Structure objective, timed segments, and blackboard demo', state: 'done' },
      { step: '03', detail: 'Generate classroom-ready handout in natural script', state: 'active' },
    ],
    previewOutput: {
      heading: 'Class 10 Physics — Ohm’s Law (45 min)',
      lines: [
        'Objective: Relate voltage, current, and resistance using a torch-bulb example.',
        '00–10 min: Everyday analogy comparing water flow in pipes to electric charge.',
        '10–30 min: Guided blackboard calculation with 3 household appliance wattages.',
        '30–45 min: 3-question exit check in accessible Hindi & English terminology.',
      ],
      footerMeta: 'Structured template · Ready to copy or export as .md',
    },
  },
  {
    id: 'regional-voice',
    title: 'Regional Voice',
    summary: 'Context-aware output in natural regional vocabulary—never awkward word-for-word machine translation.',
    workflow: 'translate',
    samplePrompt:
      'Translate and simplify this scholarship circular: "Disbursement is contingent upon quarterly attendance verification exceeding 75% and institutional bank mandate confirmation."',
    tag: 'TRANSLATION · SIMPLIFY',
    languageLabel: 'Bengali · Tamil · Marathi',
    steps: [
      { step: '01', detail: 'Identify formal legal or academic jargon clauses', state: 'done' },
      { step: '02', detail: 'Map intent into clear spoken regional idiom', state: 'done' },
      { step: '03', detail: 'Verify factual accuracy and preserve key deadlines', state: 'active' },
    ],
    previewOutput: {
      heading: 'Plain-Language Notice Breakdown',
      lines: [
        'What it means: Your scholarship installment releases once attendance stays above 75%.',
        'Required action: Confirm your college bank mandate before the quarter closes.',
        'Key terms: “Disbursement” → payment release · “Contingent upon” → depends on.',
      ],
      footerMeta: 'Preserves exact dates, thresholds, and eligibility rules',
    },
  },
  {
    id: 'tool-discovery',
    title: 'Tool Discovery',
    summary: 'Match real student, educator, and small-business tasks to the fastest workflow without navigating prompt libraries.',
    workflow: 'study-guide',
    samplePrompt:
      'Explain compound interest vs. simple interest with a realistic INR 10,000 savings example and 3 practice questions.',
    tag: 'DISCOVERY · ROUTER',
    languageLabel: 'All 6 Core Scripts',
    steps: [
      { step: '01', detail: 'Classify audience goal across study, teaching, or MSME operations', state: 'done' },
      { step: '02', detail: 'Select optimal structured response format automatically', state: 'done' },
      { step: '03', detail: 'Pre-fill contextual Indian units, currency, and examples', state: 'active' },
    ],
    previewOutput: {
      heading: 'Matched Workflow: Concept Study Guide',
      lines: [
        'Detected goal: Exam preparation & financial numeracy.',
        'Recommended structure: Analogy → INR worked example → 3 practice prompts.',
        'Alternatives available: Quick translation, quiz generator, printable summary.',
      ],
      footerMeta: 'Zero prompt engineering required to start',
    },
  },
  {
    id: 'task-execution',
    title: 'Task Execution',
    summary: 'Move straight from a single line of text to streamed, copy-ready drafts you can send, print, or share immediately.',
    workflow: 'pitch-deck',
    samplePrompt:
      'Outline a 6-slide seed pitch deck for a regional cold-chain cooperative helping vegetable farmers cut post-harvest loss.',
    tag: 'EXECUTION · LIVE STREAM',
    languageLabel: 'Streaming output',
    steps: [
      { step: '01', detail: 'Stream structured Markdown directly from the D0XA command bar', state: 'done' },
      { step: '02', detail: 'Render native Indic scripts with crisp typographic spacing', state: 'done' },
      { step: '03', detail: 'Export cleanly to Markdown or save to session history', state: 'active' },
    ],
    previewOutput: {
      heading: '6-Slide Venture Outline — Cold-Chain Cooperative',
      lines: [
        'Slide 1: Post-harvest loss across 40 mandi clusters costs farmers 18–22% margin.',
        'Slide 2: Solar-assisted micro-chambers stationed within 8 km of farm gates.',
        'Slide 3: Pay-per-crate subscription with zero upfront farmer capex.',
        'Slide 4: Pilot ask — INR 45L to deploy 6 district hubs across Q1–Q2.',
      ],
      footerMeta: 'One-click copy · Download .md · Recall recent runs',
    },
  },
];

export const TIME_SAVED_DATA: TimeSavedPoint[] = [
  { task: 'Notice', manualMinutes: 34, doxaMinutes: 4 },
  { task: 'Study Guide', manualMinutes: 48, doxaMinutes: 7 },
  { task: 'Lesson Plan', manualMinutes: 62, doxaMinutes: 9 },
  { task: 'Grant Letter', manualMinutes: 41, doxaMinutes: 6 },
  { task: '30-Day Plan', manualMinutes: 75, doxaMinutes: 12 },
  { task: 'Pitch Outline', manualMinutes: 88, doxaMinutes: 14 },
];

export const METRIC_CARDS = [
  {
    value: '1.4s',
    label: 'Median Response Latency',
    note: 'Time to first streamed token across regional workflows',
  },
  {
    value: '8',
    label: 'Supported Languages',
    note: 'Native Indic script rendering plus Indian English',
  },
  {
    value: '24+',
    label: 'Guided Workflow Templates',
    note: 'Pre-structured formats for study, teaching, and MSMEs',
  },
];

export const FOOTER_COLUMNS = [
  {
    heading: 'Platform',
    links: [
      { label: 'Command Studio', target: 'top' },
      { label: 'Workflow Engine', target: 'workflows' },
      { label: 'Time Saved Benchmarks', target: 'impact' },
      { label: 'Language Coverage', target: 'languages' },
    ],
  },
  {
    heading: 'Languages',
    links: [
      { label: 'Hindi · हिन्दी', target: 'top', langCode: 'hi' as const },
      { label: 'Bengali · বাংলা', target: 'top', langCode: 'bn' as const },
      { label: 'Tamil · தமிழ்', target: 'top', langCode: 'ta' as const },
      { label: 'Marathi · मराठी', target: 'top', langCode: 'mr' as const },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'Mission', target: 'workflows' },
      { label: 'Regional Access', target: 'languages' },
      { label: 'Benchmarks', target: 'impact' },
      { label: 'System Status', target: 'footer' },
    ],
  },
  {
    heading: 'Connect',
    links: [
      { label: 'hello@d0xa.in', href: 'mailto:hello@d0xa.in' },
      { label: 'X / Twitter', target: 'top' },
      { label: 'GitHub', target: 'top' },
      { label: 'LinkedIn', target: 'top' },
    ],
  },
];
