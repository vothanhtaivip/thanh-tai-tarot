import { useState } from 'react';
import { BookOpen, Coffee, Orbit, Sparkles, User } from 'lucide-react';
import { AboutAdmin } from './components/AboutAdmin';
import { AstrologyStudio } from './components/AstrologyStudio';
import { TarotLibrary } from './components/TarotLibrary';
import { TarotStudio } from './components/TarotStudio';
import { TeaLeafStudio } from './components/TeaLeafStudio';

type AppTab = 'tarot' | 'tealeaf' | 'astrology' | 'library' | 'about';

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('tarot');

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Sticky Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#1f2333] bg-[#08090d]/85 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            onClick={() => setActiveTab('tarot')}
            className="flex items-center gap-3 text-left cursor-pointer shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#c8a258] to-[#7c5c22] flex items-center justify-center shadow-lg shadow-[#c8a258]/20 text-[#08090d] font-serif-display font-bold text-xl">
              ✦
            </div>
            <div>
              <h1 className="font-serif-display text-xl sm:text-2xl font-bold text-[#f7e7c4] leading-none tracking-wide">
                Thành Tài
              </h1>
              <p className="text-[10px] text-[#94a3b8] tracking-widest uppercase mt-0.5 hidden md:block">
                Tarot • Trà Lá • Chiêm Tinh Thiên Văn Thực
              </p>
            </div>
          </button>

          {/* Main Tabs */}
          <nav className="flex items-center gap-1 sm:gap-1.5 rounded-xl bg-[#10131e] p-1 border border-[#222638] overflow-x-auto">
            {[
              { id: 'tarot', label: 'Trải Bài Tarot', icon: Sparkles },
              { id: 'tealeaf', label: 'Trà Lá (Tea Leaf)', icon: Coffee },
              { id: 'astrology', label: 'Bản Đồ Sao', icon: Orbit },
              { id: 'library', label: 'Thư Viện 78 Lá', icon: BookOpen },
              { id: 'about', label: 'Giới Thiệu', icon: User },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as AppTab)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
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
        {activeTab === 'tealeaf' && <TeaLeafStudio />}
        {activeTab === 'astrology' && <AstrologyStudio />}
        {activeTab === 'library' && <TarotLibrary />}
        {activeTab === 'about' && <AboutAdmin onNavigate={(t) => setActiveTab(t)} />}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1b1e2c] py-5 text-center text-xs text-[#64748b] px-4 space-y-1.5">
        <p>
          Thành Tài — Tarot Rider-Waite-Smith (1909), Bài Trà Lá (Tea Leaf) & Lịch thiên văn VSOP87/ELP2000.
          Dùng để tự soi chiếu thực tế và tham khảo quyết định, không thay thế tư vấn y tế/pháp lý chuyên môn.
        </p>
        <p>
          Phát triển & quản trị bởi{' '}
          <button
            onClick={() => {
              setActiveTab('about');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-[#c8a258] hover:underline font-medium cursor-pointer"
          >
            Admin Võ Thành Tài
          </button>
        </p>
      </footer>
    </div>
  );
}

export default App;
