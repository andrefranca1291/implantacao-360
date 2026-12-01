'use strict';

const http = require('node:http');
const { createHash, timingSafeEqual } = require('node:crypto');
const { readFile } = require('node:fs/promises');
const { join } = require('node:path');
const { reportInstructions } = require('./public/report-instructions.js');

const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/index.html', ['index.html', 'text/html']],
  ['/styles.css', ['styles.css', 'text/css']],
  ['/module-illustrations.png', ['module-illustrations.png', 'image/png']],
  ['/vendor/jspdf.umd.min.js', ['vendor/jspdf.umd.min.js', 'text/javascript']],
  ...['survey', 'infrastructure', 'app', 'report-instructions', 'report', 'pdf'].map((name) => [
    '/' + name + '.js', [name + '.js', 'text/javascript']
  ])
]);
const maxSize = 350 * 1024;
const staticSiteOrigin = 'https://implantacao-360.onrender.com';
const digest = (value) => createHash('sha256').update(value).digest();

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

async function readJson(req) {
  if (Number(req.headers['content-length']) > maxSize) return null;
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxSize) return null;
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function createApp({ apiKey, geminiKey, accessCode, model = 'gpt-5-mini' }, requestModel = fetch) {
  const accessHash = accessCode ? digest(accessCode) : null;
  const enabled = Boolean((geminiKey || apiKey) && accessHash);
  const provider = geminiKey ? 'Gemini (Google)' : 'OpenAI';
  let calls = [];
  let busy = false;

  return http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
    const path = req.url.split('?')[0];
    if (path === '/api/status' || path === '/api/report') {
      res.setHeader('Vary', 'Origin');
      if (req.headers.origin === staticSiteOrigin) {
        res.setHeader('Access-Control-Allow-Origin', staticSiteOrigin);
        if (path === '/api/report' && req.method === 'OPTIONS' && req.headers['access-control-request-method'] === 'POST') {
          res.writeHead(204, { 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' });
          return res.end();
        }
      }
    }

    if (req.method === 'GET' && path === '/api/status') return json(res, 200, { ai: enabled, provider: enabled ? provider : null });
    if (req.method === 'GET' && path === '/healthz') return json(res, 200, { ok: true });
    if (req.method === 'GET' && assets.has(path)) {
      const [filename, contentType] = assets.get(path);
      try {
        const body = await readFile(join(__dirname, 'public', filename));
        res.writeHead(200, {
          'Content-Type': contentType.startsWith('text/') ? contentType + '; charset=utf-8' : contentType,
          'Cache-Control': 'no-cache'
        });
        return res.end(body);
      } catch {
        return json(res, 500, { error: 'Falha ao carregar a aplicação.' });
      }
    }
    if (req.method !== 'POST' || path !== '/api/report') return json(res, 404, { error: 'Recurso não encontrado.' });
    if (!enabled) return json(res, 503, { error: 'A geração por IA ainda não foi configurada.' });
    if (!req.headers['content-type']?.toLowerCase().startsWith('application/json')) {
      return json(res, 415, { error: 'Formato da solicitação inválido.' });
    }

    let body;
    try {
      body = await readJson(req);
    } catch {
      return json(res, 400, { error: 'Dados do levantamento inválidos.' });
    }
    if (!body) return json(res, 413, { error: 'O levantamento excede o tamanho máximo para geração integrada.' });
    if (typeof body.access !== 'string' || !timingSafeEqual(digest(body.access), accessHash)) {
      return json(res, 403, { error: 'Código de acesso inválido.' });
    }
    if (!Array.isArray(body.data?.grupos) || body.data.grupos.length === 0) {
      return json(res, 400, { error: 'Preencha pelo menos uma resposta ou comentário.' });
    }
    const now = Date.now();
    calls = calls.filter((time) => now - time < 3600000);
    if (busy || calls.length >= 20) return json(res, 429, { error: 'Limite de geração atingido. Tente mais tarde.' });
    busy = true;
    calls.push(now);
    try {
      const input = JSON.stringify(body.data);
      const url = geminiKey
        ? 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent'
        : 'https://api.openai.com/v1/responses';
      const credentials = geminiKey ? { 'x-goog-api-key': geminiKey } : { Authorization: 'Bearer ' + apiKey };
      const parameters = geminiKey
        ? {
          systemInstruction: { parts: [{ text: reportInstructions }] },
          contents: [{ role: 'user', parts: [{ text: input }] }],
          generationConfig: { maxOutputTokens: 12000 }
        }
        : { model, store: false, instructions: reportInstructions, input, max_output_tokens: 12000 };
      const response = await requestModel(url, {
        method: 'POST', headers: { ...credentials, 'Content-Type': 'application/json' },
        body: JSON.stringify(parameters),
        signal: AbortSignal.timeout(110000)
      });
      if (response.status === 429) return json(res, 429, { error: 'A cota de geração do provedor foi atingida. Tente mais tarde.' });
      if (!response.ok) throw new Error('Provider unavailable');
      const result = await response.json();
      const candidate = result.candidates?.[0];
      const complete = geminiKey ? candidate?.finishReason === 'STOP' : result.status === 'completed';
      const parts = geminiKey ? candidate?.content?.parts?.filter((part) => !part.thought)
        : result.output?.filter((item) => item.type === 'message')
          .flatMap((item) => item.content || []).filter((item) => item.type === 'output_text');
      const text = parts?.map((part) => part.text).filter(Boolean).join(geminiKey ? '' : '\n\n').trim();
      if (!complete || !text) {
        return json(res, 502, { error: 'A IA não retornou um relatório completo. Tente gerar novamente.' });
      }
      return json(res, 200, { text });
    } catch {
      return json(res, 502, { error: 'O serviço de IA está indisponível. Tente novamente mais tarde.' });
    } finally {
      busy = false;
    }
  });
}

if (require.main === module) {
  createApp({
    apiKey: process.env.OPENAI_API_KEY,
    geminiKey: process.env.GEMINI_API_KEY,
    accessCode: process.env.REPORT_ACCESS_CODE,
    model: process.env.OPENAI_MODEL || undefined
  }).listen(Number(process.env.PORT || 10000), '0.0.0.0');
}
module.exports = { createApp };
