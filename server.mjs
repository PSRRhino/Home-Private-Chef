import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.CHEF_PORT || 8765);
const mock = process.argv.includes('--mock');
const origin = `http://127.0.0.1:${port}`;
const staticFiles = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/pantry.js', ['pantry.js', 'text/javascript; charset=utf-8']]
]);

function sendJson(response, code, data) {
  response.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(data));
}

async function readJson(request) {
  let total = 0;
  const chunks = [];
  for await (const chunk of request) {
    total += chunk.length;
    if (total > 16_000_000) throw new Error('Request is too large (10 MB file limit).');
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new Error('Invalid request JSON.'); }
}

function readFileData(data, allowedTypes) {
  if (!allowedTypes.includes(data?.mimeType)) throw new Error('Unsupported file type.');
  if (typeof data.data !== 'string' || data.data.length > 14_000_000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data.data)) throw new Error('File is missing, invalid, or too large.');
  const bytes = Buffer.from(data.data, 'base64');
  if (!bytes.length || bytes.length > 10_000_000) throw new Error('File must be between 1 byte and 10 MB.');
  return bytes;
}

async function openAiPost(url, body, contentType) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw Object.assign(new Error('Set OPENAI_API_KEY before starting the server.'), { status: 503 });
  const response = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${key}`, ...(contentType ? { 'Content-Type': contentType } : {}) }, body, signal: AbortSignal.timeout(90_000) });
  if (!response.ok) throw Object.assign(new Error(`OpenAI returned HTTP ${response.status}. Check your key, model access, and billing settings.`), { status: 502 });
  return response.json();
}

async function transcribeAudio(data) {
  const allowed = ['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/wav'];
  const bytes = readFileData(data, allowed);
  if (mock) return { text: 'carrots, rice, eggs', source: 'mock' };
  const extensions = { 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mp4': 'm4a', 'audio/mpeg': 'mp3', 'audio/wav': 'wav' };
  const body = new FormData();
  body.append('file', new Blob([bytes], { type: data.mimeType }), `pantry-voice.${extensions[data.mimeType]}`);
  body.append('model', 'gpt-transcribe');
  const result = await openAiPost('https://api.openai.com/v1/audio/transcriptions', body);
  if (typeof result.text !== 'string') throw new Error('The transcription service returned no text.');
  return { text: result.text, source: 'openai' };
}

const server = createServer(async (request, response) => {
  try {
    const path = new URL(request.url, origin).pathname;
    if (request.method === 'GET') {
      const file = staticFiles.get(path);
      if (!file) return sendJson(response, 404, { error: 'Not found.' });
      const bytes = await readFile(join(root, file[0]));
      response.writeHead(200, { 'Content-Type': file[1], 'Cache-Control': 'no-store' });
      return response.end(bytes);
    }
    if (request.method !== 'POST') return sendJson(response, 405, { error: 'Method not allowed.' });
    if (request.headers.origin && request.headers.origin !== origin) return sendJson(response, 403, { error: 'This request must come from the local app.' });
    if (path === '/api/transcribe') return sendJson(response, 200, await transcribeAudio(await readJson(request)));
    return sendJson(response, 404, { error: 'Not found.' });
  } catch (error) {
    const status = error.status || 400;
    sendJson(response, status, { error: status === 400 ? error.message : error.message });
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Home Private Chef running at ${origin}`);
  if (mock) console.log('Mock recognition is on. Results are synthetic.');
  else if (!process.env.OPENAI_API_KEY) console.log('Text features work. Set OPENAI_API_KEY and restart for recognition.');
});
