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

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/workflow/stream', async (req, res) => {
    const rawPrompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    const rawLang = typeof req.body?.language === 'string' ? req.body.language : 'auto';
    const isAutoLang = rawLang === 'auto' || !ALLOWED_LANGUAGES[rawLang];
    const languageCode = isAutoLang ? 'auto' : rawLang;
    const workflowMode =
      typeof req.body?.workflow === 'string' && WORKFLOW_INSTRUCTIONS[req.body.workflow]
        ? req.body.workflow
        : 'general';

    if (!rawPrompt) {
      res.status(400).json({ error: 'Please enter a prompt or select a guided workflow to begin.' });
      return;
    }

    if (rawPrompt.length > 4000) {
      res.status(400).json({ error: 'Prompt is too long. Please keep your request under 4,000 characters.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'The Gemini API key is not configured yet. Please check your key in the Settings > Secrets panel and try again.',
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
    const workflowGuide = WORKFLOW_INSTRUCTIONS[workflowMode];

    const systemInstruction = [
      'You are D0XA, a practical AI workflow guide built for regional-language communities across India — supporting students, educators, entrepreneurs, and everyday users.',
      langMeta.scriptNote,
      workflowGuide,
      'Tone: calm, direct, editorial, respectful, zero hype, zero emojis, zero filler introductions ("Sure, I can help!"). Start immediately with the structured output.',
      'Formatting: Clean Markdown using ## for section headings, - for bullets, and **bold** only for key labels. Keep lines scannable and concise.',
    ].join('\n\n');

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendEvent = (payload: Record<string, unknown>) => {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    try {
      const stream = await ai.interactions.create({
        model: 'gemini-helium',
        input: rawPrompt,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        stream: true,
        store: false,
      });

      sendEvent({ type: 'start', language: langMeta.label, workflow: workflowMode });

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
          message: 'No response text was generated for this prompt. Please refine your request and run again.',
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
            : 'Unable to reach the workflow service right now. Please try again shortly.';

      sendEvent({ type: 'error', message: statusHint });
      res.end();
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
