// Cloudflare Pages Function: /api/read
// Automatically active when deployed to Cloudflare Pages with GEMINI_API_KEY / GROQ_API_KEY env vars.

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface Env {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
  GROQ_API_KEY?: string;
  GROQ_MODEL?: string;
  OPENROUTER_API_KEY?: string;
  OPENROUTER_MODEL?: string;
  DAILY_FREE_LIMIT?: string;
}

const ipUsage = new Map<string, { day: string; count: number }>();

function checkQuota(ip: string, limit: number): { allowed: boolean; remaining: number } {
  const today = new Date().toISOString().slice(0, 10);
  const rec = ipUsage.get(ip);
  if (!rec || rec.day !== today) {
    ipUsage.set(ip, { day: today, count: 1 });
    return { allowed: true, remaining: Math.max(0, limit - 1) };
  }
  if (rec.count >= limit) return { allowed: false, remaining: 0 };
  rec.count += 1;
  return { allowed: true, remaining: Math.max(0, limit - rec.count) };
}

export async function onRequestPost(context: { request: Request; env: Env }): Promise<Response> {
  const { request, env } = context;
  const headers = { 'Content-Type': 'application/json; charset=utf-8' };

  const geminiKey = env.GEMINI_API_KEY?.trim();
  const groqKey = env.GROQ_API_KEY?.trim();
  const openRouterKey = env.OPENROUTER_API_KEY?.trim();

  if (!geminiKey && !groqKey && !openRouterKey) {
    return new Response(
      JSON.stringify({ code: 'UNAVAILABLE', error: 'Reader hiện đang bận, vui lòng thử lại sau.' }),
      { status: 503, headers }
    );
  }

  const limit = Number(env.DAILY_FREE_LIMIT || '6');
  const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || 'unknown';
  const quota = checkQuota(ip, limit);
  if (!quota.allowed) {
    return new Response(
      JSON.stringify({
        code: 'RATE_LIMITED',
        error: `Hôm nay bạn đã dùng hết ${limit} lượt luận trực tiếp cùng Reader. Quay lại vào ngày mai nhé!`,
        remaining: 0,
      }),
      { status: 429, headers }
    );
  }

  try {
    const body = (await request.json()) as { systemPrompt?: string; messages?: ChatMessage[] };
    if (!body?.systemPrompt || !Array.isArray(body.messages) || body.messages.length === 0) {
      return new Response(JSON.stringify({ error: 'Thiếu dữ liệu đầu vào.' }), { status: 400, headers });
    }

    const safeSystem = String(body.systemPrompt).slice(0, 3500);
    const safeMessages = body.messages.slice(-8).map((m) => ({
      role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const),
      content: String(m.content || '').slice(0, 6000),
    }));

    if (geminiKey) {
      const preferred = env.GEMINI_MODEL?.trim();
      const candidates = Array.from(
        new Set([
          ...(preferred ? [preferred] : []),
          'gemini-3-flash-preview',
          'gemini-3.1-flash-lite',
          'gemini-flash-lite-latest',
        ])
      );
      for (const model of candidates) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          model
        )}:generateContent?key=${encodeURIComponent(geminiKey)}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: safeSystem }] },
            contents: safeMessages.map((m) => ({
              role: m.role === 'assistant' ? 'model' : 'user',
              parts: [{ text: m.content }],
            })),
            generationConfig: { temperature: 0.75, maxOutputTokens: 2048 },
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          };
          const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (reply) {
            return new Response(
              JSON.stringify({ reply, providerUsed: `Gemini (${model})`, remaining: quota.remaining }),
              { status: 200, headers }
            );
          }
        }
      }
    }

    if (groqKey) {
      const model = env.GROQ_MODEL?.trim() || 'llama-3.3-70b-versatile';
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${groqKey}` },
        body: JSON.stringify({
          model,
          temperature: 0.75,
          max_tokens: 2048,
          messages: [{ role: 'system', content: safeSystem }, ...safeMessages],
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
        const reply = data?.choices?.[0]?.message?.content;
        if (reply) {
          return new Response(
            JSON.stringify({ reply, providerUsed: `Groq (${model})`, remaining: quota.remaining }),
            { status: 200, headers }
          );
        }
      }
    }

    return new Response(
      JSON.stringify({ error: 'Các nguồn AI tạm thời quá tải, vui lòng thử lại sau.' }),
      { status: 502, headers }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Lỗi xử lý server.' }),
      { status: 500, headers }
    );
  }
}
