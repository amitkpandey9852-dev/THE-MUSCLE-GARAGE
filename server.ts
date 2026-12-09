import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import express, { type Request, type Response } from 'express';
import {
  generateDietCoachReply,
  parseDietCoachPayload,
} from './server/dietCoach.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Lightweight per-IP sliding-window rate limiter (25 requests per 15 minutes)
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 25;
const ipHits = new Map<string, number[]>();

function checkIpRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const windowStart = now - RATE_WINDOW_MS;
  const recent = (ipHits.get(ip) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= RATE_MAX_REQUESTS) {
    const oldest = recent[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_WINDOW_MS - now) / 1000));
    ipHits.set(ip, recent);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  ipHits.set(ip, recent);

  // Periodic cleanup if map grows large
  if (ipHits.size > 1000) {
    for (const [key, timestamps] of ipHits.entries()) {
      const valid = timestamps.filter((ts) => ts > windowStart);
      if (valid.length === 0) ipHits.delete(key);
      else ipHits.set(key, valid);
    }
  }

  return { allowed: true };
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  const handleCoachRequest = async (req: Request, res: Response) => {
    const ip = getClientIp(req);
    const rate = checkIpRateLimit(ip);
    if (!rate.allowed) {
      res.status(429).json({
        error: `Too many requests from your device. Please wait ${Math.ceil((rate.retryAfterSec ?? 60) / 60)} minute(s) or book a Free Trial to talk directly with Coach Vicky.`,
      });
      return;
    }

    const parsed = parseDietCoachPayload(req.body);
    if (parsed.error || !parsed.data) {
      res.status(400).json({ error: parsed.error || 'Invalid request payload.' });
      return;
    }

    const result = await generateDietCoachReply(parsed.data);
    if (result.error || !result.reply) {
      res.status(result.status || 500).json({
        error: result.error || 'Failed to generate coach response.',
      });
      return;
    }

    res.json({ reply: result.reply });
  };

  app.post('/api/coach', handleCoachRequest);
  app.post('/api/diet-coach', handleCoachRequest);

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Muscle Garage server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
