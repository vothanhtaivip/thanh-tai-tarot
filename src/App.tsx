import { useState } from 'react';
import { BookOpen, Orbit, Sparkles } from 'lucide-react';
import { AstrologyStudio } from './components/AstrologyStudio';
import { TarotLibrary } from './components/TarotLibrary';
import { TarotStudio } from './components/TarotStudio';

type AppTab = 'tarot' | 'astrology' | 'library';

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('tarot');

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
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'tarot' && <TarotStudio />}
        {activeTab === 'astrology' && <AstrologyStudio />}
        {activeTab === 'library' && <TarotLibrary />}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1b1e2c] py-5 text-center text-xs text-[#64748b] px-4">
        <p>
          Thành Tài — Bộ bài công cộng Rider-Waite-Smith (1909) & Lịch thiên văn VSOP87/ELP2000.
          Dùng để tự soi chiếu thực tế và tham khảo quyết định, không thay thế tư vấn y tế/pháp lý chuyên môn.
        </p>
      </footer>
    </div>
  );
}

export default App;
