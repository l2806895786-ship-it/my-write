import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  handleCheckRewriteRequest,
  handleFeedbackRequest,
  handleTranslateRequest,
} from './server/coachService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/coach/feedback', async (req, res) => {
    const result = await handleFeedbackRequest((req.body ?? {}) as Record<string, unknown>);
    res.status(result.status).json(result.body);
  });

  app.post('/api/coach/check-rewrite', async (req, res) => {
    const result = await handleCheckRewriteRequest((req.body ?? {}) as Record<string, unknown>);
    res.status(result.status).json(result.body);
  });

  app.post('/api/coach/translate', async (req, res) => {
    const result = await handleTranslateRequest((req.body ?? {}) as Record<string, unknown>);
    res.status(result.status).json(result.body);
  });

  // Vite dev middleware or static production serving
  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProd && fs.existsSync(path.resolve(__dirname, 'vite.config.ts'))) {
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
    console.log(`MyWrite server running on http://0.0.0.0:${PORT}`);
  });
}

void createServer();
