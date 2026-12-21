import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const APP_VERSION = '1.0.0';

const ALLOWED_MODELS = new Set([
  'gemini-helium',
  'gemini-3.5-flash-lite',
  'gemini-4-hydrogen',
  'gemini-4-neon',
  'gemini-4-carbon',
  'gemini-4-argon',
]);

const ALLOWED_THINKING = new Set(['minimal', 'low', 'medium', 'high']);

const ALLOWED_ATTACHMENT_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'application/pdf',
  'text/plain',
  'text/markdown',
  'application/json',
  'text/csv',
]);

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    const aiConfigured = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');
    res.json({
      status: aiConfigured ? 'online' : 'degraded',
      aiConfigured,
      version: APP_VERSION,
      model: 'gemini-helium',
      checkedAt: new Date().toISOString(),
      message: aiConfigured
        ? 'Backend connected and AI engine configured.'
        : 'Backend connected. Configure GEMINI_API_KEY in Settings > Secrets to enable live AI responses.',
    });
  });

  app.post('/api/chat', async (req, res) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Please check Settings > Secrets to enable live AI replies.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const body = req.body ?? {};
    const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';
    const requestedModel = typeof body.model === 'string' ? body.model : 'gemini-helium';
    const model = ALLOWED_MODELS.has(requestedModel) ? requestedModel : 'gemini-helium';
    const requestedThinking =
      typeof body.thinkingLevel === 'string' ? body.thinkingLevel : 'medium';
    const thinkingLevel = ALLOWED_THINKING.has(requestedThinking) ? requestedThinking : 'medium';
    const userName =
      typeof body.userName === 'string' && body.userName.trim()
        ? body.userName.trim().slice(0, 60)
        : 'Hussan';

    const history = Array.isArray(body.history) ? body.history.slice(-12) : [];
    const attachments = Array.isArray(body.attachments) ? body.attachments.slice(0, 4) : [];

    if (!rawMessage && attachments.length === 0) {
      res.status(400).json({ error: 'Please provide a message or attachment.' });
      return;
    }

    const inputBlocks: Array<Record<string, unknown>> = [];

    for (const item of history) {
      if (!item || typeof item !== 'object') continue;
      const role = item.role === 'assistant' ? 'model_output' : 'user_input';
      const text = typeof item.content === 'string' ? item.content.slice(0, 6000) : '';
      if (!text) continue;
      inputBlocks.push({
        type: role,
        content: [{ type: 'text', text }],
      });
    }

    const currentContent: Array<Record<string, unknown>> = [];
    for (const att of attachments) {
      if (!att || typeof att !== 'object') continue;
      const mimeType = typeof att.mimeType === 'string' ? att.mimeType : '';
      const dataBase64 = typeof att.dataBase64 === 'string' ? att.dataBase64 : '';
      const name = typeof att.name === 'string' ? att.name.slice(0, 120) : 'attachment';
      if (!ALLOWED_ATTACHMENT_MIMES.has(mimeType) || !dataBase64) continue;
      if (dataBase64.length > 8_000_000) continue;

      if (mimeType.startsWith('image/')) {
        currentContent.push({
          type: 'image',
          mime_type: mimeType,
          data: dataBase64,
        });
      } else if (mimeType === 'application/pdf') {
        currentContent.push({
          type: 'document',
          mime_type: mimeType,
          data: dataBase64,
        });
      } else {
        const decodedText = Buffer.from(dataBase64, 'base64').toString('utf8').slice(0, 20000);
        currentContent.push({
          type: 'text',
          text: `Attached file (${name}):\n${decodedText}`,
        });
      }
    }

    currentContent.push({
      type: 'text',
      text: rawMessage || 'Analyze the attached file(s).',
    });

    inputBlocks.push({
      type: 'user_input',
      content: currentContent,
    });

    const systemInstruction = `You are ULTRON AI, a calm, sharp, futuristic personal AI assistant serving ${userName}. Respond concisely and accurately with clear structure. When code is helpful, format it cleanly in fenced code blocks. Never fabricate live system metrics, external tool executions, or real-time hardware states — state clearly when desktop/OS bridge integration is required.`;

    try {
      const generationConfig: Record<string, unknown> = {};
      if (model === 'gemini-helium' || model === 'gemini-3.5-flash-lite') {
        generationConfig.thinking_level = thinkingLevel;
      } else if (thinkingLevel !== 'minimal') {
        generationConfig.thinking_level = thinkingLevel;
      }

      const interaction = await ai.interactions.create({
        model,
        input: inputBlocks as never,
        system_instruction: systemInstruction,
        generation_config: generationConfig as never,
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error: 'The AI model returned an empty response. Please try again.',
        });
        return;
      }

      res.json({
        reply,
        model,
        completedAt: new Date().toISOString(),
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
      const rawMsg = errorObj?.message || 'Unable to reach AI service.';

      let userMessage = 'Failed to generate a response. Please try again.';
      if (status === 400 || status === 403) {
        userMessage =
          'The API key appears invalid or lacks permission. Please verify it in Settings > Secrets.';
      } else if (status === 429) {
        userMessage =
          'Rate limit or quota reached for this model. Try switching models or updating your billing key in Settings > Secrets.';
      } else if (status === 404) {
        userMessage = `The selected model (${model}) is currently unavailable. Try switching to gemini-helium.`;
      } else if (rawMsg.length < 220) {
        userMessage = rawMsg;
      }

      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: userMessage,
        code: status,
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!isProd && fs.existsSync(path.resolve(process.cwd(), 'index.html'))) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ULTRON AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ULTRON AI server:', err);
  process.exit(1);
});
