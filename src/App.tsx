import { useState } from 'react';
import { BookOpen, Bot, Orbit, ShieldCheck, Sparkles } from 'lucide-react';
import { AISettingsModal } from './components/AISettingsModal';
import { AstrologyStudio } from './components/AstrologyStudio';
import { TarotLibrary } from './components/TarotLibrary';
import { TarotStudio } from './components/TarotStudio';
import { type AIConfig, isAIConfigured, loadAIConfig } from './engines/aiReader';

type AppTab = 'tarot' | 'astrology' | 'library';

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('tarot');
  const [aiConfig, setAiConfig] = useState<AIConfig>(loadAIConfig);
  const [showAISettings, setShowAISettings] = useState(false);

  const aiReady = isAIConfigured(aiConfig);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Sticky Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#1f2333] bg-[#08090d]/85 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#c8a258] to-[#7c5c22] flex items-center justify-center shadow-lg shadow-[#c8a258]/20 text-[#08090d] font-serif-display font-bold text-xl">
              ✦
            </div>
            <div>
              <h1 className="font-serif-display text-xl sm:text-2xl font-bold text-[#f7e7c4] leading-none tracking-wide">
                Thành Tài
              </h1>
              <p className="text-[10px] text-[#94a3b8] tracking-widest uppercase mt-0.5 hidden sm:block">
                Tarot Chuẩn Rider-Waite • Chiêm Tinh Thiên Văn Thực
              </p>
            </div>
          </div>

          {/* Main Tabs */}
          <nav className="flex items-center gap-1.5 rounded-xl bg-[#10131e] p-1 border border-[#222638]">
            {[
              { id: 'tarot', label: 'Trải Bài Tarot', icon: Sparkles },
              { id: 'astrology', label: 'Bản Đồ Sao', icon: Orbit },
              { id: 'library', label: 'Thư Viện 78 Lá', icon: BookOpen },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as AppTab)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 sm:px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#c8a258] text-[#0b0d15] shadow-sm'
                      : 'text-[#94a3b8] hover:text-[#f7e7c4]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls: AI Reader Settings + Local Privacy */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAISettings(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                aiReady
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                  : 'border-[#c8a258]/50 bg-[#c8a258]/15 text-[#f7e7c4] hover:bg-[#c8a258]/25'
              }`}
              title="Kết nối Gemini API / Ollama Local / OpenAI để AI luận trực tiếp"
            >
              <Bot className="w-3.5 h-3.5" />
              <span className="hidden md:inline">
                {aiConfig.provider === 'server-proxy'
                  ? 'AI Public: Sẵn sàng'
                  : aiConfig.provider === 'builtin-local'
                  ? 'Trợ Lý Luận: Offline'
                  : aiReady
                  ? 'AI Reader: Sẵn sàng'
                  : 'Kết nối AI Reader'}
              </span>
            </button>
            <div className="hidden xl:flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] text-emerald-300">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>100% Local</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'tarot' && (
          <TarotStudio
            aiConfig={aiConfig}
            onOpenAISettings={() => setShowAISettings(true)}
          />
        )}
        {activeTab === 'astrology' && (
          <AstrologyStudio
            aiConfig={aiConfig}
            onOpenAISettings={() => setShowAISettings(true)}
          />
        )}
        {activeTab === 'library' && <TarotLibrary />}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1b1e2c] py-5 text-center text-xs text-[#64748b] px-4">
        <p>
          Thành Tài — Bộ bài công cộng Rider-Waite-Smith (1909) & Lịch thiên văn VSOP87/ELP2000 (astronomy-engine).
          Dùng để tự soi chiếu thực tế và tham khảo quyết định, không thay thế tư vấn y tế/pháp lý chuyên môn.
        </p>
      </footer>

      {showAISettings && (
        <AISettingsModal
          config={aiConfig}
          onSave={setAiConfig}
          onClose={() => setShowAISettings(false)}
        />
      )}
    </div>
  );
}

export default App;
