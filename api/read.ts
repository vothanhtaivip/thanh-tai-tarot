import type { IncomingMessage, ServerResponse } from 'http';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ReadPayload {
  systemPrompt: string;
  messages: ChatMessage[];
}

// In-memory per-instance rate limiter (effective for casual abuse protection on Serverless)
const ipUsageMap = new Map<string, { day: string; count: number }>();

function getClientIp(req: IncomingMessage): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) return fwd.split(',')[0].trim();
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.length > 0) return realIp.trim();
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(ip: string, limit: number): { allowed: boolean; remaining: number } {
  const today = new Date().toISOString().slice(0, 10);
  const existing = ipUsageMap.get(ip);
  if (!existing || existing.day !== today) {
    ipUsageMap.set(ip, { day: today, count: 1 });
    return { allowed: true, remaining: Math.max(0, limit - 1) };
  }
  if (existing.count >= limit) {
    return { allowed: false, remaining: 0 };
  }
  existing.count += 1;
  return { allowed: true, remaining: Math.max(0, limit - existing.count) };
}

async function callGemini(apiKey: string, model: string, systemPrompt: string, messages: ChatMessage[]): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      generationConfig: { temperature: 0.75, maxOutputTokens: 2048 },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Gemini ${res.status}: ${err.slice(0, 200)}`);
  }
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini returned empty response');
  return text;
}

async function callOpenAICompatible(
  baseUrl: string,
  apiKey: string,
  model: string,
  systemPrompt: string,
  messages: ChatMessage[]
): Promise<string> {
  const res = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.75,
      max_tokens: 2048,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI-Compat ${res.status}: ${err.slice(0, 200)}`);
  }
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error('Provider returned empty response');
  return text;
}

export default async function handler(req: IncomingMessage & { body?: ReadPayload }, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const groqKey = process.env.GROQ_API_KEY?.trim();
  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();

  if (!geminiKey && !groqKey && !openRouterKey) {
    res.statusCode = 503;
    res.end(
      JSON.stringify({
        code: 'NO_SERVER_KEY',
        error: 'Server chưa cấu hình GEMINI_API_KEY hoặc GROQ_API_KEY.',
      })
    );
    return;
  }

  const dailyLimit = Number(process.env.DAILY_FREE_LIMIT || '6');
  const ip = getClientIp(req);
  const quota = checkRateLimit(ip, dailyLimit);
  if (!quota.allowed) {
    res.statusCode = 429;
    res.end(
      JSON.stringify({
        code: 'RATE_LIMITED',
        error: `Bạn đã dùng hết ${dailyLimit} lượt luận AI miễn phí hôm nay. Quay lại vào ngày mai hoặc bấm "Cài AI" để dùng API Key riêng.`,
        remaining: 0,
      })
    );
    return;
  }

  try {
    let payload: ReadPayload | undefined = req.body;
    if (!payload || typeof payload === 'string') {
      const chunks: Buffer[] = [];
      for await (const chunk of req) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      const raw = Buffer.concat(chunks).toString('utf8');
      payload = raw ? JSON.parse(raw) : undefined;
    }

    if (!payload?.systemPrompt || !Array.isArray(payload.messages) || payload.messages.length === 0) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Thiếu dữ liệu systemPrompt hoặc messages.' }));
      return;
    }

    // Basic abuse guard on payload size
    const safeMessages = payload.messages.slice(-8).map((m) => ({
      role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const),
      content: String(m.content || '').slice(0, 6000),
    }));
    const safeSystem = String(payload.systemPrompt).slice(0, 3500);

    const errors: string[] = [];

    // 1. Primary: Google Gemini with automatic multi-model fallback chain
    if (geminiKey) {
      const preferred = process.env.GEMINI_MODEL?.trim();
      const candidates = Array.from(
        new Set([
          ...(preferred ? [preferred] : []),
          'gemini-3-flash-preview',
          'gemini-3.1-flash-lite',
          'gemini-flash-lite-latest',
        ])
      );
      for (const model of candidates) {
        try {
          const reply = await callGemini(geminiKey, model, safeSystem, safeMessages);
          res.statusCode = 200;
          res.end(JSON.stringify({ reply, providerUsed: `Gemini (${model})`, remaining: quota.remaining }));
          return;
        } catch (e) {
          errors.push(`${model}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
    }

    // 2. Fallback: Groq (Ultra-fast Llama 3.3 70B free tier)
    if (groqKey) {
      try {
        const model = process.env.GROQ_MODEL?.trim() || 'llama-3.3-70b-versatile';
        const reply = await callOpenAICompatible(
          'https://api.groq.com/openai/v1',
          groqKey,
          model,
          safeSystem,
          safeMessages
        );
        res.statusCode = 200;
        res.end(JSON.stringify({ reply, providerUsed: `Groq (${model})`, remaining: quota.remaining }));
        return;
      } catch (e) {
        errors.push(e instanceof Error ? e.message : String(e));
      }
    }

    // 3. Fallback: OpenRouter
    if (openRouterKey) {
      try {
        const model = process.env.OPENROUTER_MODEL?.trim() || 'google/gemini-2.0-flash-exp:free';
        const reply = await callOpenAICompatible(
          'https://openrouter.ai/api/v1',
          openRouterKey,
          model,
          safeSystem,
          safeMessages
        );
        res.statusCode = 200;
        res.end(JSON.stringify({ reply, providerUsed: `OpenRouter (${model})`, remaining: quota.remaining }));
        return;
      } catch (e) {
        errors.push(e instanceof Error ? e.message : String(e));
      }
    }

    res.statusCode = 502;
    res.end(
      JSON.stringify({
        error: 'Các nguồn AI tạm thời quá tải. Vui lòng thử lại sau ít phút.',
        details: errors.join(' | '),
      })
    );
  } catch (err) {
    res.statusCode = 500;
    res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Lỗi server nội bộ.' }));
  }
}
