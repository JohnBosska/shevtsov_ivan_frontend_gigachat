import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import { Readable } from 'node:stream';
import multer from 'multer';

// GigaChat использует сертификаты НУЦ Минцифры — для учебного проекта
// отключаем TLS-проверку. В проде — положить корневой сертификат.
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const GIGACHAT_API = 'https://gigachat.devices.sberbank.ru/api/v1';
const GIGACHAT_OAUTH = 'https://ngw.devices.sberbank.ru/api/v2/oauth';
const AUTH_KEY = process.env.GIGACHAT_AUTH_KEY;
const SCOPE = process.env.GIGACHAT_SCOPE || 'GIGACHAT_API_PERS';
const PORT = process.env.PORT || 3001;

if (!AUTH_KEY) {
  console.error('[server] GIGACHAT_AUTH_KEY is not set. See .env.example');
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '25mb' }));

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });

let cachedToken = null;
let tokenExpiresAt = 0;

async function getToken() {
  if (cachedToken && Date.now() < tokenExpiresAt - 60_000) return cachedToken;
  const rqUid = crypto.randomUUID();
  const res = await fetch(GIGACHAT_OAUTH, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${AUTH_KEY}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
      RqUID: rqUid,
    },
    body: new URLSearchParams({ scope: SCOPE }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OAuth ${res.status}: ${text}`);
  }
  const data = await res.json();
  cachedToken = data.access_token;
  tokenExpiresAt = data.expires_at ?? Date.now() + 25 * 60 * 1000;
  return cachedToken;
}

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.get('/api/models', async (_req, res) => {
  try {
    const token = await getToken();
    const r = await fetch(`${GIGACHAT_API}/models`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    });
    const text = await r.text();
    res.status(r.status).type('application/json').send(text);
  } catch (e) {
    res.status(500).json({ error: String(e?.message ?? e) });
  }
});

app.post('/api/chat/completions', async (req, res) => {
  try {
    const token = await getToken();
    const isStream = !!req.body?.stream;
    const upstream = await fetch(`${GIGACHAT_API}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        Accept: isStream ? 'text/event-stream' : 'application/json',
      },
      body: JSON.stringify(req.body),
    });

    if (!upstream.ok) {
      const text = await upstream.text();
      return res.status(upstream.status).type('application/json').send(text);
    }

    if (isStream && upstream.body) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders?.();

      const nodeStream = Readable.fromWeb(upstream.body);
      req.on('close', () => {
        try { nodeStream.destroy(); } catch {}
      });
      nodeStream.on('error', (e) => {
        console.error('[stream error]', e);
        try { res.end(); } catch {}
      });
      nodeStream.pipe(res);
    } else {
      const text = await upstream.text();
      res.status(upstream.status).type('application/json').send(text);
    }
  } catch (e) {
    res.status(500).json({ error: String(e?.message ?? e) });
  }
});

app.post('/api/files', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'file is required' });
    const token = await getToken();
    const fd = new FormData();
    const blob = new Blob([req.file.buffer], { type: req.file.mimetype });
    fd.append('file', blob, req.file.originalname);
    fd.append('purpose', req.body.purpose || 'general');
    const r = await fetch(`${GIGACHAT_API}/files`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      body: fd,
    });
    const text = await r.text();
    res.status(r.status).type('application/json').send(text);
  } catch (e) {
    res.status(500).json({ error: String(e?.message ?? e) });
  }
});

app.listen(PORT, () => {
  console.log(`[server] GigaChat proxy listening on http://localhost:${PORT}`);
  console.log(`[server] scope=${SCOPE}`);
});
