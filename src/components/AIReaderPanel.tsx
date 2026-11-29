import React, { useState } from 'react';
import { Bot, Check, Copy, Loader2, Send, Settings2, Sparkles } from 'lucide-react';
import {
  type AIConfig,
  type ChatMessage,
  callAIReader,
  callServerProxyAI,
  isAIConfigured,
} from '../engines/aiReader';

interface Props {
  aiConfig: AIConfig;
  onOpenSettings: () => void;
  title: string;
  subtitle: string;
  systemPrompt: string;
  initialUserPrompt: string;
  onLocalGenerate: () => string;
  onLocalFollowUp: (followUpQuestion: string) => string;
  followUpPlaceholder?: string;
}

/**
 * Lightweight markdown renderer for clean bold + bullet + paragraph display
 */
function renderSimpleMarkdown(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={idx} className="h-2" />;

    const isHeading = /^#{1,3}\s+/.test(trimmed);
    const cleanLine = trimmed.replace(/^#{1,3}\s+/, '');
    const isBullet = /^[-*•]\s+/.test(cleanLine);
    const content = isBullet ? cleanLine.replace(/^[-*•]\s+/, '') : cleanLine;

    // Parse **bold** segments
    const parts = content.split(/(\*\*[^*]+\*\*)/g).map((part, pIdx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={pIdx} className="font-semibold text-[#f7e7c4]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <React.Fragment key={pIdx}>{part}</React.Fragment>;
    });

    if (isHeading) {
      return (
        <h5 key={idx} className="text-sm font-bold text-[#f7e7c4] pt-2 pb-0.5">
          {parts}
        </h5>
      );
    }
    if (isBullet) {
      return (
        <div key={idx} className="flex items-start gap-2 pl-1 text-xs sm:text-sm text-[#e2e8f0] leading-relaxed">
          <span className="text-[#c8a258] mt-1">•</span>
          <span>{parts}</span>
        </div>
      );
    }
    return (
      <p key={idx} className="text-xs sm:text-sm text-[#e2e8f0] leading-relaxed">
        {parts}
      </p>
    );
  });
}

export const AIReaderPanel: React.FC<Props> = ({
  aiConfig,
  onOpenSettings,
  title,
  subtitle,
  systemPrompt,
  initialUserPrompt,
  onLocalGenerate,
  onLocalFollowUp,
  followUpPlaceholder = 'Hỏi xoáy thêm dựa trên dữ liệu này (VD: Nếu tôi đợi thêm 2 tháng thì sao? Khi nào có kết quả?)...',
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [followUp, setFollowUp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const isLocalOffline = aiConfig.provider === 'builtin-local';
  const isServerProxy = aiConfig.provider === 'server-proxy';
  const configured = isAIConfigured(aiConfig);

  const executeReply = async (history: ChatMessage[], followUpText?: string): Promise<string> => {
    if (isLocalOffline) {
      await new Promise((r) => setTimeout(r, 240));
      setStatusNote('Đang chạy: Tự luận Offline (không dùng API)');
      return followUpText ? onLocalFollowUp(followUpText) : onLocalGenerate();
    }

    if (isServerProxy) {
      try {
        const { status, data } = await callServerProxyAI(systemPrompt, history);
        if (status === 200 && data.reply) {
          setStatusNote(
            `AI thật: ${data.providerUsed || 'Server AI'}${
              typeof data.remaining === 'number' ? ` • Còn ${data.remaining} lượt miễn phí hôm nay` : ''
            }`
          );
          return data.reply;
        }
        if (status === 429) {
          throw new Error(data.error || 'Bạn đã hết lượt luận AI miễn phí hôm nay.');
        }
        // 503 NO_SERVER_KEY or 404 (local dev without .env.local): gracefully fall back to offline engine
        if (status === 503 || status === 404) {
          setStatusNote(
            'Chưa gắn GEMINI_API_KEY trong .env.local / server — đang tự động dùng bản Offline. Thêm GEMINI_API_KEY trên Vercel/Cloudflare để bật AI thật cho khách!'
          );
          return followUpText ? onLocalFollowUp(followUpText) : onLocalGenerate();
        }
        throw new Error(data.error || `Lỗi server AI (${status})`);
      } catch (err) {
        if (err instanceof TypeError) {
          setStatusNote('Không kết nối được /api/read — đang tự động dùng bản Offline.');
          return followUpText ? onLocalFollowUp(followUpText) : onLocalGenerate();
        }
        throw err;
      }
    }

    const reply = await callAIReader(aiConfig, systemPrompt, history);
    setStatusNote(`AI trực tiếp: ${aiConfig.provider === 'ollama' ? 'Ollama Local' : aiConfig.model}`);
    return reply;
  };

  const runInitialAI = async () => {
    if (!configured) {
      onOpenSettings();
      return;
    }
    setLoading(true);
    setError(null);
    const initialHistory: ChatMessage[] = [{ role: 'user', content: initialUserPrompt }];
    try {
      const reply = await executeReply(initialHistory);
      setMessages([...initialHistory, { role: 'assistant', content: reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể gọi AI Reader.');
    } finally {
      setLoading(false);
    }
  };

  const sendFollowUp = async () => {
    const q = followUp.trim();
    if (!q || loading) return;
    if (!configured) {
      onOpenSettings();
      return;
    }
    setLoading(true);
    setError(null);
    const baseHistory: ChatMessage[] =
      messages.length > 0 ? messages : [{ role: 'user', content: initialUserPrompt }];
    const nextHistory: ChatMessage[] = [...baseHistory, { role: 'user', content: q }];
    setMessages(nextHistory);
    setFollowUp('');
    try {
      const reply = await executeReply(nextHistory, q);
      setMessages([...nextHistory, { role: 'assistant', content: reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể gọi AI Reader.');
    } finally {
      setLoading(false);
    }
  };

  const copyPrompt = async () => {
    const full = `${systemPrompt}\n\n---\n\n${initialUserPrompt}`;
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setError('Không thể copy tự động trên trình duyệt này.');
    }
  };

  const visibleMessages = messages.filter((_, idx) => idx > 0); // hide raw mega-prompt at index 0

  return (
    <div className="rounded-2xl border border-[#c8a258]/40 bg-gradient-to-br from-[#141726] to-[#0f121d] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#c8a258]/15 border border-[#c8a258]/40 flex items-center justify-center text-[#f7e7c4] shrink-0 mt-0.5">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#f7e7c4]">{title}</h4>
            <p className="text-xs text-[#94a3b8] mt-0.5">{subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={runInitialAI}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#c8a258] to-[#a7823d] px-3.5 py-2 text-xs font-semibold text-[#0b0d15] hover:brightness-110 transition cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            {messages.length > 0 ? 'Luận lại bằng AI' : 'Hỏi AI luận trực tiếp'}
          </button>

          <button
            onClick={copyPrompt}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#2d3244] bg-[#161a29] px-3 py-2 text-xs font-medium text-[#cbd5e1] hover:border-[#c8a258]/60 hover:text-[#f7e7c4] transition cursor-pointer"
            title="Copy toàn bộ dữ liệu bài/bản đồ sao kèm prompt chuyên gia để dán sang ChatGPT/Gemini"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#c8a258]" />}
            {copied ? 'Đã copy Prompt!' : 'Copy Prompt chuẩn'}
          </button>

          <button
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1 rounded-xl border border-[#2d3244] bg-[#161a29] px-2.5 py-2 text-xs text-[#94a3b8] hover:text-[#f7e7c4] transition cursor-pointer"
            title="Cài đặt AI (Gemini / Ollama / OpenAI)"
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {isServerProxy
                ? 'AI Public'
                : isLocalOffline
                ? 'Offline (0 API)'
                : configured
                ? `${aiConfig.provider === 'ollama' ? 'Ollama' : aiConfig.model}`
                : 'Cài AI'}
            </span>
          </button>
        </div>
      </div>

      {statusNote && (
        <div className="rounded-xl border border-[#2a2e42] bg-[#0c0f18] px-3 py-2 text-[11px] text-[#94a3b8]">
          {statusNote}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
          {error}
        </div>
      )}

      {visibleMessages.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-[#232738]">
          {visibleMessages.map((msg, i) => (
            <div
              key={i}
              className={
                msg.role === 'user'
                  ? 'ml-auto max-w-[85%] rounded-xl border border-[#c8a258]/40 bg-[#c8a258]/10 px-3.5 py-2.5 text-xs text-[#f7e7c4]'
                  : 'rounded-xl border border-[#25293a] bg-[#0c0f18] p-4 space-y-1'
              }
            >
              {msg.role === 'user' ? msg.content : renderSimpleMarkdown(msg.content)}
            </div>
          ))}

          {/* Follow-up Q&A bar */}
          <div className="flex gap-2 pt-1">
            <input
              type="text"
              value={followUp}
              onChange={(e) => setFollowUp(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') sendFollowUp();
              }}
              placeholder={followUpPlaceholder}
              className="flex-1 rounded-xl border border-[#2a2e42] bg-[#0b0d15] px-3.5 py-2 text-xs text-[#f1ece1] placeholder-[#525b75] focus:border-[#c8a258] focus:outline-none"
            />
            <button
              onClick={sendFollowUp}
              disabled={loading || !followUp.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#c8a258] px-3.5 py-2 text-xs font-semibold text-[#0b0d15] hover:brightness-110 disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Hỏi tiếp
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
