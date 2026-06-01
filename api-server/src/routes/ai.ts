import { Router } from 'express';
import { authMiddleware, AuthRequest } from '../middlewares/auth';
import { Response } from 'express';

const router = Router();

router.post('/ai/chat', authMiddleware, async (req: AuthRequest, res: Response) => {
  const { messages, context } = req.body;
  const apiKey = "AIzaSyAxT0L4karpM4HmGiUp0bLhH6jfNyCIkCg";

  if (!apiKey) {
    return res.status(500).json({ success: false, error: 'API key not configured' });
  }

  const systemPrompt = `You are a helpful study assistant. The student has the following context:
- Pending tasks: ${JSON.stringify(context?.tasks || [])}
- Upcoming exams: ${JSON.stringify(context?.exams || [])}
Help them study effectively and answer their questions.`;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-beta': 'messages-2023-12-15',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1024,
        system: systemPrompt,
        stream: true,
        messages: messages.map((m: any) => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: m.content,
        })),
      }),
    });

    console.log('Claude status:', response.status);

    if (!response.ok) {
      const error = await response.text();
      console.log('Claude error:', error);
      res.write(`data: ${JSON.stringify({ error })}\n\n`);
      return res.end();
    }

    const reader = response.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (!data || data === '[DONE]') continue;
        try {
          const parsed = JSON.parse(data);

          // Stream text deltas
          if (parsed.type === 'content_block_delta' && parsed.delta?.type === 'text_delta') {
            res.write(`data: ${JSON.stringify({ content: parsed.delta.text })}\n\n`);
          }

          // Signal end of stream
          if (parsed.type === 'message_stop') {
            res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
          }
        } catch {}
      }
    }
  } catch (e: any) {
    console.log('Error:', e.message);
    res.write(`data: ${JSON.stringify({ error: e.message })}\n\n`);
  } finally {
    res.end();
  }
});

export default router;