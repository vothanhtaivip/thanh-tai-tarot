import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { FULL_TAROT_DECK, type TarotCard, type TarotSuit } from '../data/tarot';

const SUIT_TABS: { id: 'all' | TarotSuit; label: string }[] = [
  { id: 'all', label: 'Tất cả (78)' },
  { id: 'major', label: 'Ẩn Chính (22)' },
  { id: 'wands', label: 'Bộ Gậy — Lửa (14)' },
  { id: 'cups', label: 'Bộ Cốc — Nước (14)' },
  { id: 'swords', label: 'Bộ Kiếm — Khí (14)' },
  { id: 'pentacles', label: 'Bộ Tiền — Đất (14)' },
];

export const TarotLibrary: React.FC = () => {
  const [suitFilter, setSuitFilter] = useState<'all' | TarotSuit>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<TarotCard | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FULL_TAROT_DECK.filter((c) => {
      if (suitFilter !== 'all' && c.suit !== suitFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.nameVi.toLowerCase().includes(q) ||
        c.astrology.toLowerCase().includes(q) ||
        c.uprightKeywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [suitFilter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif-display text-3xl font-semibold text-[#f7e7c4] tracking-wide">
            Thư Viện 78 Lá Rider-Waite-Smith (1909)
          </h2>
          <p className="text-sm text-[#94a3b8] mt-1">
            Tra cứu nhanh nghĩa Xuôi / Ngược, tương ứng Chiêm tinh (Golden Dawn), điểm mù và lời khuyên thực tế
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#64748b] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm tên lá, từ khóa, cung hoàng đạo..."
            className="w-full rounded-xl border border-[#2a2e42] bg-[#0e111b] pl-9 pr-3 py-2 text-xs text-[#f1ece1] placeholder-[#525b75] focus:border-[#c8a258] focus:outline-none"
          />
        </div>
      </div>

      {/* Suit filter pills */}
      <div className="flex flex-wrap gap-2">
        {SUIT_TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setSuitFilter(t.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-medium border transition cursor-pointer ${
              suitFilter === t.id
                ? 'border-[#c8a258] bg-[#c8a258]/15 text-[#f7e7c4]'
                : 'border-[#25293a] bg-[#131724] text-[#94a3b8] hover:text-[#ece7dc]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3.5">
        {filtered.map((card) => (
          <button
            key={card.id}
            onClick={() => setSelected(card)}
            className="group rounded-2xl border border-[#232738] bg-[#10131e] p-2.5 text-left hover:border-[#c8a258]/70 transition cursor-pointer flex flex-col"
          >
            <div className="aspect-[2/3.35] w-full rounded-xl overflow-hidden bg-[#090b12] border border-[#2a2e42]">
              <img
                src={card.image}
                alt={card.name}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <p className="mt-2 text-xs font-semibold text-[#f7e7c4] line-clamp-1">{card.nameVi}</p>
            <p className="text-[10px] text-[#94a3b8] line-clamp-1">
              {card.name} • {card.element}
            </p>
          </button>
        ))}
      </div>

      {/* Card Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[#c8a258]/40 bg-[#10131e] p-5 sm:p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <img
                  src={selected.image}
                  alt={selected.name}
                  className="w-28 rounded-xl border border-[#c8a258]/50 shrink-0"
                />
                <div className="space-y-1.5">
                  <span className="text-[11px] font-mono-tech uppercase text-[#c8a258]">
                    {selected.arcana === 'major' ? `Ẩn Chính • ${selected.roman}` : `Ẩn Phụ • ${selected.element}`}
                  </span>
                  <h3 className="font-serif-display text-2xl font-bold text-[#f7e7c4]">
                    {selected.nameVi}
                  </h3>
                  <p className="text-xs text-[#94a3b8]">
                    {selected.name} • {selected.astrology}
                  </p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {selected.uprightKeywords.map((kw) => (
                      <span key={kw} className="rounded bg-[#1a1e2e] px-2 py-0.5 text-[10px] text-[#e5c176]">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-[#94a3b8] hover:bg-[#1e2233] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 text-xs leading-relaxed">
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3.5 space-y-1.5">
                <p className="font-semibold text-emerald-300">Lá Xuôi (Upright)</p>
                <p className="text-[#e2e8f0]">{selected.uprightCore}</p>
                <p className="text-rose-300/90 pt-1">
                  <strong>Điểm mù:</strong> {selected.hardTruthUpright}
                </p>
                <p className="text-emerald-200/90">
                  <strong>Hành động:</strong> {selected.actionUpright}
                </p>
              </div>
              <div className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-3.5 space-y-1.5">
                <p className="font-semibold text-rose-300">Lá Ngược (Reversed)</p>
                <p className="text-[#e2e8f0]">{selected.reversedCore}</p>
                <p className="text-rose-300/90 pt-1">
                  <strong>Điểm mù:</strong> {selected.hardTruthReversed}
                </p>
                <p className="text-amber-200/90">
                  <strong>Hành động:</strong> {selected.actionReversed}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
