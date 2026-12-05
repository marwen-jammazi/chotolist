import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';

if (!process.env.GEMINI_API_KEY) {
  console.error('Missing GEMINI_API_KEY in .env');
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '100kb' }));

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

const SYSTEM_PROMPT = `You are a friendly, helpful AI assistant.
You can talk about any subject: casual chat, questions, advice, coding, jokes.
Keep replies clear and conversational. Be concise unless the user wants detail.`;

const EXTRACT_PROMPT = `You extract todo tasks from a user's message.

Rules:
- Only extract tasks the user clearly wants to do or be reminded of.
- Casual chat, questions and general conversation contain NO tasks. Return an empty list.
- Write each title as a short action phrase, e.g. "Buy milk", "Call mom".
- Split a message with several tasks into separate tasks.
- If the user gives a due date or time ("tomorrow", "Friday"), set dueDate to an ISO date (YYYY-MM-DD) using today's date below. Otherwise set dueDate to null.

Reply with ONLY valid JSON in exactly this shape:
{"tasks":[{"title":"string","dueDate":"YYYY-MM-DD or null"}]}`;

const MAX_HISTORY = 20;

/** Convert frontend history into Gemini's format (roles: user / model). */
function buildContents(history, message) {
  const clean = (Array.isArray(history) ? history : [])
    .filter(m => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string')
    .map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }))
    .slice(-MAX_HISTORY);

  // Our UI starts with an assistant greeting; the conversation must start with the user.
  while (clean.length && clean[0].role === 'model') clean.shift();

  return [...clean, { role: 'user', parts: [{ text: message }] }];
}

/** Pull a JSON object out of the model's text, even if it added extra words. */
function parseTasks(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1) return [];

  try {
    const data = JSON.parse(text.slice(start, end + 1));
    if (!Array.isArray(data.tasks)) return [];

    return data.tasks
      .filter(t => t && typeof t.title === 'string' && t.title.trim())
      .map(t => ({
        title: t.title.trim().slice(0, 200),
        dueDate: /^\d{4}-\d{2}-\d{2}$/.test(t.dueDate ?? '') ? t.dueDate : null
      }))
      .slice(0, 10);
  } catch {
    return [];
  }
}

function sendError(res, err, label) {
  console.error(`${label}:`, err?.message ?? err);

  if (err?.status === 429) {
    return res.status(429).json({
      error: 'The free AI limit was reached. Please wait a minute and try again.',
      detail: err.message
    });
  }

  res.status(502).json({
    error: 'The AI service failed. Please try again.',
    detail: err?.message ?? String(err) // remove this line before deploying anywhere public
  });
}

app.get('/health', (req, res) => {
  res.json({ ok: true, model: MODEL });
});

app.post('/chat', async (req, res) => {
  const { message, history } = req.body ?? {};

  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'message is required' });
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: buildContents(history, message.trim()),
      config: {
        systemInstruction: SYSTEM_PROMPT,
        maxOutputTokens: 2048
      }
    });

    const reply = (response.text ?? '').trim();

    // Empty text usually means the reply was blocked by a safety filter.
    res.json({
      reply: reply || "Sorry, I couldn't answer that one. Could you rephrase it?"
    });
  } catch (err) {
    sendError(res, err, 'Chat error');
  }
});

app.post('/extract-tasks', async (req, res) => {
  const { message } = req.body ?? {};

  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'message is required' });
  }

  const today = new Date().toISOString().slice(0, 10);

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: 'user', parts: [{ text: message.trim() }] }],
      config: {
        systemInstruction: `${EXTRACT_PROMPT}\n\nToday's date: ${today}`,
        responseMimeType: 'application/json',
        temperature: 0,
        maxOutputTokens: 1024
      }
    });

    res.json({ tasks: parseTasks(response.text ?? '') });
  } catch (err) {
    sendError(res, err, 'Extract error');
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`AI service running on http://localhost:${port} (model: ${MODEL})`));