import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const ALLOWED_LANGUAGES: Record<string, { label: string; native: string; scriptNote: string }> = {
  en: { label: 'English', native: 'English', scriptNote: 'Respond in clear, natural Indian English.' },
  hi: {
    label: 'Hindi',
    native: 'हिन्दी',
    scriptNote: 'Respond in natural, idiomatic Hindi written in Devanagari script (use crisp, accessible vocabulary rather than overly archaic Sanskritized words). Keep technical terms clear where helpful.',
  },
  bn: {
    label: 'Bengali',
    native: 'বাংলা',
    scriptNote: 'Respond in natural, clear Bengali written in Bengali script (চলিত ভাষা), accessible to everyday readers, students, and educators.',
  },
  bilingual: {
    label: 'Bilingual (BN + EN)',
    native: 'BN + EN',
    scriptNote: 'Respond in clear Bilingual Bengali + English format: write explanations in natural, easy-to-read Bengali (চলিত ভাষা) while weaving exact English exam terminology and concise English revision phrases inline so students master both scripts.',
  },
  ta: {
    label: 'Tamil',
    native: 'தமிழ்',
    scriptNote: 'Respond in natural, accessible Tamil written in Tamil script, clear and practical for learners and founders.',
  },
  mr: {
    label: 'Marathi',
    native: 'मराठी',
    scriptNote: 'Respond in natural, clear Marathi written in Devanagari script, practical and conversational yet structured.',
  },
  te: {
    label: 'Telugu',
    native: 'తెలుగు',
    scriptNote: 'Respond in natural, clear Telugu written in Telugu script, easy to read and immediately actionable.',
  },
  kn: {
    label: 'Kannada',
    native: 'ಕನ್ನಡ',
    scriptNote: 'Respond in natural, clear Kannada written in Kannada script, practical and structured.',
  },
  gu: {
    label: 'Gujarati',
    native: 'ગુજરાતી',
    scriptNote: 'Respond in natural, clear Gujarati written in Gujarati script, practical and concise.',
  },
};

const WORKFLOW_INSTRUCTIONS: Record<string, string> = {
  general:
    'Turn the user request into a crisp, practical, step-by-step outcome. Use clean Markdown headings (##), concise bullet points, and one immediate "Next Step" section.',
  'lesson-plan':
    'Create a practical, classroom-ready lesson plan tailored for Indian educators. Structure it cleanly with: ## Learning Objective, ## Materials Needed, ## Session Flow (timed segments), ## Classroom Activity, and ## Quick Assessment (3 questions). Keep it ready to print or teach immediately.',
  'pitch-deck':
    'Draft a crisp 6-slide pitch deck outline tailored for an Indian startup, social enterprise, or small business. Structure each slide with ## Slide N: Title, the core single-sentence takeaway, and 2–3 concrete bullet points. End with ## Immediate Funding or Pilot Ask.',
  translate:
    'Translate and simplify the input text so a regional-language reader can understand it effortlessly without losing factual accuracy. Structure the response with: ## Clear Translation, ## Plain-Language Summary (3 short points), and ## Key Terms Explained.',
  'study-guide':
    'Build a focused study guide for students preparing in regional contexts. Include: ## Core Concept, ## Simple Real-World Analogy, ## Step-by-Step Breakdown, ## 3 Practice Questions (with brief hints), and ## Common Mistake to Avoid.',
  'business-plan':
    'Write a grounded one-page action plan for a local entrepreneur or MSME in India. Include: ## Customer & Problem, ## Practical Offer, ## First 30-Day Execution Steps, ## Low-Cost Marketing Channel, and ## Key Unit Economics to Track.',
  'grant-letter':
    'Draft a clear, respectful, formal application or outreach letter ready for editing with bracketed placeholders like [Name], [Institution], [Date]. Include ## Ready-to-Send Draft and ## Supporting Checklist.',
};

const MARK_WEIGHT_GUIDES: Record<'2M' | '3M' | '5M', string> = {
  '2M': 'Exam Mark Weight: **2-Mark Format**. Deliver a crisp 2-line definition followed by ## Key Terms listing the exact 2–4 scoring keywords. Keep it ultra-concise and exam-ready.',
  '3M': 'Exam Mark Weight: **3-Mark Format**. Deliver a structured 3–4 bullet point breakdown under ## Key Points, plus ## Formula / Rule (only if a formula, equation, date, or core rule applies). Keep every line crisp and high-yield.',
  '5M': 'Exam Mark Weight: **5-Mark Format** (full board-exam answer). Structure strictly with: ## Introduction (2 concise lines), ## Key Points (4–5 numbered points), ## Example / Diagram Cue (1 worked example or quick labelled sketch cue), and ## Conclusion (1 crisp line).',
};

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

function validateUploadedImage(raw: unknown):
  | { ok: true; value: { mimeType: string; data: string } | null }
  | { ok: false; error: string } {
  if (raw === undefined || raw === null) {
    return { ok: true, value: null };
  }
  if (typeof raw !== 'object') {
    return { ok: false, error: 'Invalid photo payload.' };
  }
  const obj = raw as Record<string, unknown>;
  const mimeType = typeof obj.mimeType === 'string' ? obj.mimeType.trim().toLowerCase() : '';
  const data = typeof obj.data === 'string' ? obj.data.trim() : '';

  if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
    return {
      ok: false,
      error: 'Unsupported image type. Please upload a JPEG, PNG, WebP, or GIF photo.',
    };
  }
  if (!data || !/^[A-Za-z0-9+/=]+$/.test(data)) {
    return { ok: false, error: 'Uploaded image data could not be read. Please try another photo.' };
  }
  const estimatedBytes = Math.floor((data.length * 3) / 4);
  if (estimatedBytes > MAX_IMAGE_BYTES) {
    return { ok: false, error: 'Photo is too large. Please keep uploads under 5 MB.' };
  }
  return { ok: true, value: { mimeType, data } };
}

const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_TEXT_ATTACHMENT_CHARS = 16000;

function validateUploadedDocument(raw: unknown):
  | { ok: true; value: { name: string; mimeType: 'application/pdf'; data: string } | null }
  | { ok: false; error: string } {
  if (raw === undefined || raw === null) {
    return { ok: true, value: null };
  }
  if (typeof raw !== 'object') {
    return { ok: false, error: 'Invalid document payload.' };
  }
  const obj = raw as Record<string, unknown>;
  const name = typeof obj.name === 'string' ? obj.name.trim().slice(0, 120) : 'document.pdf';
  const mimeType = typeof obj.mimeType === 'string' ? obj.mimeType.trim().toLowerCase() : '';
  const data = typeof obj.data === 'string' ? obj.data.trim() : '';

  if (mimeType !== 'application/pdf') {
    return { ok: false, error: 'Only PDF documents are supported for direct file reading.' };
  }
  if (!data || !/^[A-Za-z0-9+/=]+$/.test(data)) {
    return { ok: false, error: 'Uploaded PDF data could not be read. Please try another file.' };
  }
  const estimatedBytes = Math.floor((data.length * 3) / 4);
  if (estimatedBytes > MAX_DOCUMENT_BYTES) {
    return { ok: false, error: 'PDF is too large. Please keep uploads under 5 MB.' };
  }
  return { ok: true, value: { name, mimeType: 'application/pdf', data } };
}

function validateTextAttachment(raw: unknown):
  | { ok: true; value: { name: string; content: string } | null }
  | { ok: false; error: string } {
  if (raw === undefined || raw === null) {
    return { ok: true, value: null };
  }
  if (typeof raw !== 'object') {
    return { ok: false, error: 'Invalid text attachment payload.' };
  }
  const obj = raw as Record<string, unknown>;
  const name = typeof obj.name === 'string' ? obj.name.trim().slice(0, 120) : 'notes.txt';
  const content = typeof obj.content === 'string' ? obj.content.trim() : '';
  if (!content) {
    return { ok: false, error: 'The uploaded text file appears to be empty.' };
  }
  if (content.length > MAX_TEXT_ATTACHMENT_CHARS) {
    return {
      ok: true,
      value: { name, content: content.slice(0, MAX_TEXT_ATTACHMENT_CHARS) },
    };
  }
  return { ok: true, value: { name, content } };
}

async function createApp() {
  const app = express();
  const standardJson = express.json({ limit: '1mb' });
  const uploadJson = express.json({ limit: '10mb' });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/capabilities', (_req, res) => {
    res.json({
      visionAvailable: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.post('/api/workflow/stream', uploadJson, async (req, res) => {
    const rawPrompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    const rawLang = typeof req.body?.language === 'string' ? req.body.language : 'auto';
    const isAutoLang = rawLang === 'auto' || !ALLOWED_LANGUAGES[rawLang];
    const languageCode = isAutoLang ? 'auto' : rawLang;
    const workflowMode =
      typeof req.body?.workflow === 'string' && WORKFLOW_INSTRUCTIONS[req.body.workflow]
        ? req.body.workflow
        : 'general';
    const rawMarkWeight = typeof req.body?.markWeight === 'string' ? req.body.markWeight : '3M';
    const markWeight: '2M' | '3M' | '5M' =
      rawMarkWeight === '2M' || rawMarkWeight === '3M' || rawMarkWeight === '5M'
        ? rawMarkWeight
        : '3M';

    const imageCheck = validateUploadedImage(req.body?.image);
    if (!imageCheck.ok) {
      res.status(400).json({ error: imageCheck.error });
      return;
    }
    const uploadedImage = imageCheck.value;

    const docCheck = validateUploadedDocument(req.body?.document);
    if (!docCheck.ok) {
      res.status(400).json({ error: docCheck.error });
      return;
    }
    const uploadedDocument = docCheck.value;

    const textCheck = validateTextAttachment(req.body?.textAttachment);
    if (!textCheck.ok) {
      res.status(400).json({ error: textCheck.error });
      return;
    }
    const textAttachment = textCheck.value;

    if (!rawPrompt && !uploadedImage && !uploadedDocument && !textAttachment) {
      res.status(400).json({
        error: 'Please enter a prompt, pick a syllabus chip, or attach a file or photo to begin.',
      });
      return;
    }

    if (rawPrompt.length > 4000) {
      res.status(400).json({ error: 'Prompt is too long. Please keep your request under 4,000 characters.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'Vision and AI generation are currently unavailable. You can paste or edit the text lines directly to continue.',
        fallbackMode: Boolean(uploadedImage),
      });
      return;
    }

    const langMeta = isAutoLang
      ? {
          label: 'Auto-detect',
          native: 'Auto',
          scriptNote:
            'Respond naturally in whichever Indian language the user writes in or explicitly requests (e.g., Marathi, Bengali, Tamil, Hindi, Telugu, Kannada, Gujarati, Malayalam, Punjabi, Odia, Urdu, Assamese, or English). If no specific language is requested or detected, reply in clear Indian English.',
        }
      : ALLOWED_LANGUAGES[languageCode];

    const isStudyMode = workflowMode === 'study-guide';
    const workflowGuide = isStudyMode
      ? MARK_WEIGHT_GUIDES[markWeight]
      : WORKFLOW_INSTRUCTIONS[workflowMode];

    const keywordHighlightRule =
      languageCode === 'bn' || languageCode === 'bilingual' || isStudyMode
        ? 'Keyword Highlighting: Whenever writing Bengali or Bilingual (Bengali + English) explanations, wrap core English technical, scientific, mathematical, or exam-scoring terms in bold markdown (e.g., **Lens Formula**, **Discriminant**, **Photosynthesis**, **Swadeshi Movement**) so examiners\' keywords stand out immediately during fast revision.'
        : '';

    const visionRule = uploadedImage
      ? 'Photo Input Rule: Carefully read the legible text, equations, or diagram labels from the attached photo. Never guess unreadable words or fabricate textbook citations — explicitly note "(unclear in photo)" for any blurred section. Convert what is visible into a crisp, exam-ready revision sheet matching the requested mark weight and language.'
      : '';

    const documentRule = uploadedDocument || textAttachment
      ? 'Document Input Rule: Ground the response strictly in the attached document text. Never fabricate citations, page numbers, or missing clauses — note clearly if a section is illegible or absent.'
      : '';

    const systemInstruction = [
      'You are D0XA, a practical AI workflow guide built for regional-language communities across India — supporting students, educators, entrepreneurs, and everyday users.',
      langMeta.scriptNote,
      workflowGuide,
      keywordHighlightRule,
      visionRule,
      documentRule,
      'Integrity: Never invent citations or imply this draft was graded by a board examiner.',
      'Tone: calm, direct, editorial, respectful, zero hype, zero emojis, zero filler introductions ("Sure, I can help!"). Start immediately with the structured output.',
      'Formatting: Clean Markdown using ## for section headings, - for bullets, 1. 2. 3. for numbered points, and **bold** for key terms and labels. Keep lines scannable and concise.',
    ]
      .filter(Boolean)
      .join('\n\n');

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendEvent = (payload: Record<string, unknown>) => {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    try {
      const promptWithTextAttachment = textAttachment
        ? `${rawPrompt || 'Turn the attached notes into a clear, exam-ready revision sheet.'}\n\n--- Attached File: ${textAttachment.name} ---\n${textAttachment.content}`
        : rawPrompt;

      const contentParts: Array<
        | { type: 'image'; mime_type: string; data: string }
        | { type: 'document'; mime_type: 'application/pdf'; data: string }
        | { type: 'text'; text: string }
      > = [];

      if (uploadedImage) {
        contentParts.push({
          type: 'image',
          mime_type: uploadedImage.mimeType,
          data: uploadedImage.data,
        });
      }
      if (uploadedDocument) {
        contentParts.push({
          type: 'document',
          mime_type: 'application/pdf',
          data: uploadedDocument.data,
        });
      }

      const defaultPromptText = uploadedImage
        ? 'Turn the legible content from this photo into a clear, exam-ready revision sheet.'
        : uploadedDocument
          ? `Turn the key content from the attached PDF (${uploadedDocument.name}) into a clear, exam-ready revision sheet.`
          : 'Turn the attached notes into a clear, exam-ready revision sheet.';

      const interactionInput =
        contentParts.length > 0
          ? [
              ...contentParts,
              {
                type: 'text' as const,
                text: promptWithTextAttachment || defaultPromptText,
              },
            ]
          : promptWithTextAttachment;

      const stream = await ai.interactions.create({
        model: 'gemini-helium',
        input: interactionInput,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        stream: true,
        store: false,
      });

      sendEvent({
        type: 'start',
        language: langMeta.label,
        workflow: workflowMode,
        markWeight: isStudyMode ? markWeight : undefined,
        usedVision: Boolean(uploadedImage),
        usedDocument: Boolean(uploadedDocument || textAttachment),
      });

      let emittedText = false;
      for await (const event of stream) {
        if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
          emittedText = true;
          sendEvent({ type: 'delta', text: event.delta.text });
        }
      }

      if (!emittedText) {
        sendEvent({
          type: 'error',
          message: uploadedImage
            ? 'No readable study content was returned for this photo. You can paste or edit the text lines directly and run again.'
            : uploadedDocument
              ? 'No readable content was returned for this PDF. Try pasting key lines directly and run again.'
              : 'No response text was generated for this prompt. Please refine your request and run again.',
          fallbackMode: Boolean(uploadedImage),
        });
      } else {
        sendEvent({ type: 'done' });
      }
      res.end();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to complete the workflow request right now.';
      console.error('[D0XA /api/workflow/stream]', err);
      const statusHint =
        /PERMISSION_DENIED|API_KEY_INVALID|401|403/i.test(message)
          ? 'Please verify the GEMINI_API_KEY in the Settings > Secrets panel.'
          : /RESOURCE_EXHAUSTED|429/i.test(message)
            ? 'Rate limit reached. Wait a moment and try again, or check your quota in Settings > Secrets.'
            : uploadedImage
              ? 'Unable to analyze this photo right now. You can paste or edit the text lines directly to continue.'
              : uploadedDocument
                ? 'Unable to read this PDF right now. You can paste key lines directly to continue.'
                : 'Unable to reach the workflow service right now. Please try again shortly.';

      sendEvent({ type: 'error', message: statusHint, fallbackMode: Boolean(uploadedImage) });
      res.end();
    }
  });

  app.post('/api/quiz/generate', standardJson, async (req, res) => {
    const rawNotes = typeof req.body?.notes === 'string' ? req.body.notes.trim() : '';
    const rawLang = typeof req.body?.language === 'string' ? req.body.language : 'auto';
    const isAutoLang = rawLang === 'auto' || !ALLOWED_LANGUAGES[rawLang];
    const languageCode = isAutoLang ? 'auto' : rawLang;
    const rawMarkWeight = typeof req.body?.markWeight === 'string' ? req.body.markWeight : '3M';
    const markWeight: '2M' | '3M' | '5M' =
      rawMarkWeight === '2M' || rawMarkWeight === '3M' || rawMarkWeight === '5M'
        ? rawMarkWeight
        : '3M';

    if (!rawNotes) {
      res.status(400).json({ error: 'Generate a revision sheet first to create practice questions.' });
      return;
    }

    if (rawNotes.length > 12000) {
      res.status(400).json({ error: 'Notes are too long to build a quick quiz. Please trim them slightly.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Practice quiz generation is unavailable until the API key is configured in Settings > Secrets.',
      });
      return;
    }

    const langMeta = isAutoLang
      ? {
          label: 'Auto-detect',
          scriptNote:
            'Match the primary language and script used in the provided revision notes (e.g., English, Bengali, or Bilingual Bengali + English).',
        }
      : ALLOWED_LANGUAGES[languageCode];

    const systemInstruction = [
      'You are D0XA creating a quick 3-question self-check quiz for an Indian student.',
      langMeta.scriptNote,
      `Target difficulty/depth aligned with a ${markWeight} exam revision sheet.`,
      'STRICT GROUNDING: Every question, option, correct answer, explanation, and sourceCue MUST be derived strictly from the provided study notes. Never invent external facts, dates, or page citations, and never claim board-examiner grading.',
      'Each question must have exactly 4 concise, plausible options and exactly 1 unambiguously correct option (correctIndex 0–3). Keep explanations to 1–2 crisp sentences. For Bengali or Bilingual mode, keep core English technical keywords exact.',
    ].join('\n\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Study Notes:\n\n${rawNotes}\n\nGenerate 3 exam-style multiple-choice practice questions grounded strictly in these notes.`,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              questions: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    question: { type: 'string' },
                    options: {
                      type: 'array',
                      items: { type: 'string' },
                    },
                    correctIndex: { type: 'integer' },
                    explanation: { type: 'string' },
                    sourceCue: { type: 'string' },
                  },
                  required: ['question', 'options', 'correctIndex', 'explanation'],
                },
              },
            },
            required: ['questions'],
          },
        },
        store: false,
      });

      const rawJson = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(rawJson) as { questions?: unknown[] };
      const rawQuestions = Array.isArray(parsed?.questions) ? parsed.questions : [];

      const sanitized = rawQuestions
        .slice(0, 3)
        .map((q, idx) => {
          const item = (q && typeof q === 'object' ? q : {}) as Record<string, unknown>;
          const question = typeof item.question === 'string' ? item.question.trim() : '';
          const options = Array.isArray(item.options)
            ? item.options
                .filter((o): o is string => typeof o === 'string' && o.trim().length > 0)
                .map((o) => o.trim())
                .slice(0, 4)
            : [];
          const rawIdx = typeof item.correctIndex === 'number' ? Math.floor(item.correctIndex) : 0;
          const correctIndex = rawIdx >= 0 && rawIdx < options.length ? rawIdx : 0;
          const explanation = typeof item.explanation === 'string' ? item.explanation.trim() : '';
          const sourceCue = typeof item.sourceCue === 'string' ? item.sourceCue.trim() : undefined;

          if (!question || options.length < 2) return null;
          return {
            id: `q-${idx + 1}`,
            question,
            options,
            correctIndex,
            explanation: explanation || 'Review the highlighted section in your revision notes.',
            sourceCue: sourceCue || undefined,
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);

      if (sanitized.length === 0) {
        res.status(502).json({
          error: 'Could not generate grounded questions from these notes. Please try again.',
        });
        return;
      }

      res.json({
        questions: sanitized,
        languageLabel: langMeta.label,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to generate practice questions right now.';
      console.error('[D0XA /api/quiz/generate]', err);
      const statusHint =
        /PERMISSION_DENIED|API_KEY_INVALID|401|403/i.test(message)
          ? 'Please verify the GEMINI_API_KEY in the Settings > Secrets panel.'
          : /RESOURCE_EXHAUSTED|429/i.test(message)
            ? 'Rate limit reached. Wait a moment and try again.'
            : 'Unable to build the quiz right now. Please retry shortly.';
      res.status(500).json({ error: statusHint });
    }
  });

  if (isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`D0XA server listening on http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start D0XA server:', err);
  process.exit(1);
});
