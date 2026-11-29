import React, { useState } from 'react';
import { Loader2, MessageCircle, Send, Sparkles } from 'lucide-react';
import { type ChatMessage, callServerProxyAI } from '../engines/aiReader';

interface Props {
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
        <div
          key={idx}
          className="flex items-start gap-2 pl-1 text-xs sm:text-sm text-[#e2e8f0] leading-relaxed"
        >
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
  title,
  subtitle,
  systemPrompt,
  initialUserPrompt,
  onLocalGenerate,
  onLocalFollowUp,
  followUpPlaceholder = 'Hỏi xoáy thêm cùng Reader (VD: Nếu tôi đợi thêm 2 tháng thì sao? Khi nào có kết quả?)...',
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [followUp, setFollowUp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);

  const executeReply = async (history: ChatMessage[], followUpText?: string): Promise<string> => {
    try {
      const { status, data } = await callServerProxyAI(systemPrompt, history);
      if (status === 200 && data.reply) {
        if (typeof data.remaining === 'number') {
          setRemaining(data.remaining);
        }
        return data.reply;
      }
      if (status === 429) {
        setRemaining(0);
        throw new Error('Hôm nay bạn đã dùng hết lượt luận trực tiếp cùng Reader. Vui lòng quay lại vào ngày mai nhé!');
      }
      // Graceful silent fallback if backend is temporarily busy or offline
      return followUpText ? onLocalFollowUp(followUpText) : onLocalGenerate();
    } catch (err) {
      if (err instanceof Error && err.message.includes('hết lượt')) {
        throw err;
      }
      return followUpText ? onLocalFollowUp(followUpText) : onLocalGenerate();
    }
  };

  const runInitialReading = async () => {
    if (loading) return;
    setLoading(true);
    setError(null);
    const initialHistory: ChatMessage[] = [{ role: 'user', content: initialUserPrompt }];
    try {
      const reply = await executeReply(initialHistory);
      setMessages([...initialHistory, { role: 'assistant', content: reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reader hiện đang bận, vui lòng thử lại sau ít phút.');
    } finally {
      setLoading(false);
    }
  };

  const sendFollowUp = async () => {
    const q = followUp.trim();
    if (!q || loading) return;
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
      setError(err instanceof Error ? err.message : 'Reader hiện đang bận, vui lòng thử lại sau ít phút.');
    } finally {
      setLoading(false);
    }
  };

  const visibleMessages = messages.filter((_, idx) => idx > 0);

  return (
    <div className="rounded-2xl border border-[#c8a258]/40 bg-gradient-to-br from-[#141726] to-[#0f121d] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#c8a258]/15 border border-[#c8a258]/40 flex items-center justify-center text-[#f7e7c4] shrink-0 mt-0.5">
            <MessageCircle className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#f7e7c4]">{title}</h4>
            <p className="text-xs text-[#94a3b8] mt-0.5">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {remaining !== null && remaining > 0 && (
            <span className="text-[11px] text-[#94a3b8] hidden sm:inline">
              Còn {remaining} lượt hôm nay
            </span>
          )}
          <button
            onClick={runInitialReading}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#c8a258] to-[#a7823d] px-4 py-2 text-xs font-semibold text-[#0b0d15] hover:brightness-110 transition cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            {messages.length > 0 ? 'Luận lại cùng Reader' : 'Hỏi Reader luận trực tiếp'}
          </button>
        </div>
      </div>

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
