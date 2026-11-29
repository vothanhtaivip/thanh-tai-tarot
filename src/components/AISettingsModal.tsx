import React, { useState } from 'react';
import { Bot, Check, Cpu, KeyRound, X } from 'lucide-react';
import { type AIConfig, type AIProvider, saveAIConfig } from '../engines/aiReader';

interface Props {
  config: AIConfig;
  onSave: (cfg: AIConfig) => void;
  onClose: () => void;
}

const PROVIDER_PRESETS: Record<AIProvider, { label: string; desc: string; defaultModel: string; defaultUrl: string }> = {
  'server-proxy': {
    label: 'AI Server Miễn Phí (Public Web — Mặc định, không cần nhập Key)',
    desc: 'Gọi qua /api/read ẩn key trên Vercel/Cloudflare (Gemini + Groq fallback). Khách vào web dùng AI thật ngay; nếu chạy local chưa gắn .env.local sẽ tự chuyển về bản Offline',
    defaultModel: 'server-free-ai',
    defaultUrl: '',
  },
  'builtin-local': {
    label: 'Tự Luận Offline (Không cần mạng, không cần API)',
    desc: 'Chạy 100% logic nội bộ trong trình duyệt, phản hồi tức thì không giới hạn lượt',
    defaultModel: 'offline-smart-reader',
    defaultUrl: '',
  },
  ollama: {
    label: 'Ollama Local (AI thật chạy trên máy — Không cần API Key)',
    desc: 'Chạy model AI thật (Qwen2.5 / Gemma / Llama) trên localhost:11434 miễn phí hoàn toàn',
    defaultModel: 'qwen2.5:7b',
    defaultUrl: 'http://localhost:11434',
  },
  gemini: {
    label: 'Google Gemini API (Tự nhập Key riêng — Không giới hạn lượt)',
    desc: 'Lấy key miễn phí tại aistudio.google.com nếu bạn muốn vượt giới hạn lượt mỗi ngày',
    defaultModel: 'gemini-3-flash-preview',
    defaultUrl: '',
  },
  'openai-compatible': {
    label: 'OpenAI / OpenRouter / Groq / LM Studio',
    desc: 'Dùng bất kỳ endpoint chuẩn OpenAI nào với API Key riêng của bạn',
    defaultModel: 'gpt-4o-mini',
    defaultUrl: 'https://api.openai.com/v1',
  },
};

export const AISettingsModal: React.FC<Props> = ({ config, onSave, onClose }) => {
  const [draft, setDraft] = useState<AIConfig>(config);

  const switchProvider = (provider: AIProvider) => {
    const preset = PROVIDER_PRESETS[provider];
    setDraft((prev) => ({
      ...prev,
      provider,
      model: preset.defaultModel,
      baseUrl: preset.defaultUrl || prev.baseUrl,
    }));
  };

  const handleSave = () => {
    saveAIConfig(draft);
    onSave(draft);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[#c8a258]/40 bg-[#10131e] p-5 sm:p-6 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#222638] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#c8a258]/15 border border-[#c8a258]/40 flex items-center justify-center text-[#f7e7c4]">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif-display text-xl font-bold text-[#f7e7c4]">
                Cài Đặt AI Reader Trực Tiếp
              </h3>
              <p className="text-xs text-[#94a3b8]">
                AI sẽ đọc toàn bộ lá bài / bản đồ sao và trả lời thẳng vào câu hỏi của bạn
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#94a3b8] hover:bg-[#1e2233] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Provider Selection */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#c8a258]">
            1. Chọn nguồn AI
          </label>
          <div className="grid gap-2">
            {(Object.keys(PROVIDER_PRESETS) as AIProvider[]).map((p) => {
              const info = PROVIDER_PRESETS[p];
              const active = draft.provider === p;
              return (
                <button
                  key={p}
                  onClick={() => switchProvider(p)}
                  className={`text-left rounded-xl border p-3 transition cursor-pointer ${
                    active
                      ? 'border-[#c8a258] bg-[#c8a258]/12'
                      : 'border-[#25293a] bg-[#141724] hover:border-[#3c435e]'
                  }`}
                >
                  <div className="text-xs font-semibold text-[#f7e7c4]">{info.label}</div>
                  <div className="text-[11px] text-[#94a3b8] mt-0.5">{info.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Credentials / Model */}
        {draft.provider !== 'builtin-local' && draft.provider !== 'server-proxy' && (
          <div className="space-y-3">
            {draft.provider !== 'ollama' && (
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#cbd5e1] mb-1">
                  <KeyRound className="w-3.5 h-3.5 text-[#c8a258]" /> API Key (chỉ lưu local trong trình duyệt của bạn)
                </label>
                <input
                  type="password"
                  value={draft.apiKey}
                  onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
                  placeholder={draft.provider === 'gemini' ? 'AIzaSy...' : 'sk-...'}
                  className="w-full rounded-xl border border-[#2a2e42] bg-[#0b0d15] px-3.5 py-2 text-xs font-mono-tech text-[#f1ece1] focus:border-[#c8a258] focus:outline-none"
                />
              </div>
            )}

            {draft.provider !== 'gemini' && (
              <div>
                <label className="block text-xs font-semibold text-[#cbd5e1] mb-1">
                  Base URL
                </label>
                <input
                  type="text"
                  value={draft.baseUrl}
                  onChange={(e) => setDraft({ ...draft, baseUrl: e.target.value })}
                  placeholder="http://localhost:11434"
                  className="w-full rounded-xl border border-[#2a2e42] bg-[#0b0d15] px-3.5 py-2 text-xs font-mono-tech text-[#f1ece1] focus:border-[#c8a258] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#cbd5e1] mb-1">
                <Cpu className="w-3.5 h-3.5 text-[#c8a258]" /> Tên Model
              </label>
              <input
                type="text"
                value={draft.model}
                onChange={(e) => setDraft({ ...draft, model: e.target.value })}
                placeholder="gemini-2.5-flash"
                className="w-full rounded-xl border border-[#2a2e42] bg-[#0b0d15] px-3.5 py-2 text-xs font-mono-tech text-[#f1ece1] focus:border-[#c8a258] focus:outline-none"
              />
            </div>
          </div>
        )}

        <div className="rounded-xl border border-[#232738] bg-[#0d1019] p-3 text-[11px] text-[#94a3b8] leading-relaxed">
          Mẹo: Ngay cả khi bạn <strong>không cài API Key</strong>, app vẫn có sẵn bộ máy kết luận trực diện (Có/Không/Tương lai) offline và nút <strong>Copy Prompt chuẩn</strong> để dán 1 giây sang ChatGPT/Gemini!
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#222638]">
          <button
            onClick={onClose}
            className="rounded-xl border border-[#2d3244] px-4 py-2 text-xs font-medium text-[#cbd5e1] hover:text-white cursor-pointer"
          >
            Hủy
          </button>
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#c8a258] to-[#a7823d] px-4 py-2 text-xs font-semibold text-[#0b0d15] hover:brightness-110 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" /> Lưu cấu hình AI
          </button>
        </div>
      </div>
    </div>
  );
};
