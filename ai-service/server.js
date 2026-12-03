import express from 'express';
import cors from 'cors';
import Anthropic from '@anthropic-ai/sdk';

const app = express();
app.use(cors());
app.use(express.json({ limit: '100kb' }));

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment

const MODEL = 'claude-sonnet-5-5';

const SYSTEM_PROMPT = `You are a friendly, helpful AI assistant.
You can talk about any subject: casual chat, questions, advice, coding, jokes.
Keep replies clear and conversational. Be concise unless the user wants detail.`;

const MAX_HISTORY = 20;

/** Turn the frontend history into a valid message list for the API. */
function buildMessages(history, message) {
  const clean = (Array.isArray(history) ? history : [])
    .filter(m => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string')
    .map(m => ({ role: m.role, content: m.content }))
    .slice(-MAX_HISTORY);

  // The API requires the conversation to start with a user message.
  // Our UI starts with an assistant greeting, so drop leading assistant turns.
  while (clean.length && clean[0].role === 'assistant') clean.shift();

  return [...clean, { role: 'user', content: message }];
}

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.post('/chat', async (req, res) => {
  const { message, history } = req.body ?? {};

  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'message is required' });
  }

  try {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: buildMessages(history, message.trim())
    });

    const reply = response.content
      .filter(block => block.type === 'text')
      .map(block => block.text)
      .join('');

    res.json({ reply });
  } catch (err) {
    console.error('LLM error:', err?.message ?? err);
    res.status(502).json({ error: 'The AI service failed. Please try again.' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`AI service running on http://localhost:${port}`));