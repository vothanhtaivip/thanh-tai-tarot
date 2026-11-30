import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  CheckCircle2,
  Coffee,
  Eye,
  History,
  RotateCcw,
  Shuffle,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import {
  ASTRAL_HOUSES,
  ASTRAL_HOUSE_BY_ID,
  TEA_SYMBOL_BY_ID,
  TEA_SYMBOL_DECK,
} from '../data/tealeaf/deck';
import type {
  AstralHouseId,
  DrawnTeaCard,
  SavedTeaReading,
  TeaSpreadId,
  TeaSymbolCard,
} from '../data/tealeaf/types';
import {
  TEA_SPREADS,
  buildTeaLeafReaderPrompt,
  dealTeaSpread,
  generateLocalTeaLeafReading,
  getClockwiseMonthsFromNow,
  stirTeaPouch,
  synthesizeTeaReading,
} from '../engines/teaLeafEngine';
import { AIReaderPanel } from './AIReaderPanel';
import {
  AstralHouseMedallion,
  TeaLeafCardBack,
  TeaLeafCardVisual,
} from './TeaLeafCardVisual';

const STORAGE_KEY = 'thanh_tai_tealeaf_history_v1';

const QUICK_QUESTIONS = [
  'Trong 1–3 tháng tới tôi có cơ hội tiền bạc hay hợp đồng nào đáng chú ý không?',
  'Chuyện tình cảm sắp tới diễn biến ra sao, có yếu tố cảnh báo nào cần né?',
  'Công việc hiện tại có biến động gì trong quý tới, tôi nên chuẩn bị trước điều gì?',
];

function loadHistory(): SavedTeaReading[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export const TeaLeafStudio: React.FC = () => {
  const [spreadId, setSpreadId] = useState<TeaSpreadId>('astral-pyramid');
  const [astralHouseId, setAstralHouseId] = useState<AstralHouseId>('wealth');
  const [yearMode, setYearMode] = useState<'compact-12' | 'full-48'>('full-48');
  const [question, setQuestion] = useState('');

  const [phase, setPhase] = useState<'setup' | 'picking' | 'result'>('setup');
  const [pouchDeck, setPouchDeck] = useState<TeaSymbolCard[]>(() => stirTeaPouch(TEA_SYMBOL_DECK));
  const [isStirring, setIsStirring] = useState(false);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [drawnCards, setDrawnCards] = useState<DrawnTeaCard[]>([]);
  const [selectedCardIdx, setSelectedCardIdx] = useState(0);
  const [selectedYearMonthSlot, setSelectedYearMonthSlot] = useState(1); // 1..12

  const [history, setHistory] = useState<SavedTeaReading[]>(loadHistory);
  const [showHistory, setShowHistory] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const spreadMeta = useMemo(
    () => TEA_SPREADS.find((s) => s.id === spreadId) ?? TEA_SPREADS[0],
    [spreadId]
  );

  const clockwiseMonths = useMemo(() => getClockwiseMonthsFromNow(), []);

  const targetPickCount =
    spreadId === 'astral-pyramid'
      ? 9
      : spreadId === 'coming-week'
      ? 7
      : spreadId === 'quick-three'
      ? 3
      : yearMode === 'compact-12'
      ? 12
      : 48;

  const canManualPick = spreadId !== 'coming-year' || yearMode === 'compact-12';

  const handleStirPouch = () => {
    setIsStirring(true);
    setTimeout(() => {
      setPouchDeck(stirTeaPouch(TEA_SYMBOL_DECK));
      setIsStirring(false);
    }, 480);
  };

  const startManualPicking = () => {
    if (!canManualPick) {
      quickDeal();
      return;
    }
    setPouchDeck(stirTeaPouch(TEA_SYMBOL_DECK));
    setPickedIndices([]);
    setDrawnCards([]);
    setSelectedCardIdx(0);
    setSavedToast(false);
    setPhase('picking');
  };

  const buildSlotMeta = (idx: number): { slotLabel: string; tier: number; subIndex?: number } => {
    if (spreadId === 'astral-pyramid') {
      const labels = [
        'Tầng 1 • Hiện tại (1)',
        'Tầng 1 • Hiện tại (2)',
        'Tầng 2 • Diễn biến (1)',
        'Tầng 2 • Diễn biến (2)',
        'Tầng 2 • Diễn biến (3)',
        'Tầng 3 • Kết cục (1)',
        'Tầng 3 • Kết cục (2)',
        'Tầng 3 • Kết cục (3)',
        'Tầng 3 • Kết cục (4)',
      ];
      const tiers = [1, 1, 2, 2, 2, 3, 3, 3, 3];
      return { slotLabel: labels[idx], tier: tiers[idx] };
    }
    if (spreadId === 'coming-week') {
      return { slotLabel: idx === 0 ? 'Ngày 1 (Hôm nay/Mai)' : `Ngày ${idx + 1}`, tier: idx + 1 };
    }
    if (spreadId === 'coming-year') {
      return { slotLabel: `${clockwiseMonths[idx].nameVi} (Trọng tâm)`, tier: idx + 1, subIndex: 1 };
    }
    const qLabels = ['1. Nguyên Nhân / Hiện Trạng', '2. Biến Cố / Tác Động', '3. Kết Quả Thực Tế'];
    return { slotLabel: qLabels[idx], tier: idx + 1 };
  };

  const pickRoundCard = (deckIdx: number) => {
    if (pickedIndices.includes(deckIdx) || drawnCards.length >= targetPickCount) return;
    const card = pouchDeck[deckIdx];
    const meta = buildSlotMeta(drawnCards.length);
    const nextDrawn = [...drawnCards, { card, ...meta }];
    setPickedIndices((prev) => [...prev, deckIdx]);
    setDrawnCards(nextDrawn);

    if (nextDrawn.length === targetPickCount) {
      setTimeout(() => {
        setSelectedCardIdx(0);
        setSelectedYearMonthSlot(1);
        setPhase('result');
      }, 280);
    }
  };

  const quickDeal = () => {
    const dealt = dealTeaSpread(spreadId, { yearMode });
    setDrawnCards(dealt);
    setSelectedCardIdx(0);
    setSelectedYearMonthSlot(1);
    setSavedToast(false);
    setPhase('result');
  };

  const resetReading = () => {
    setPhase('setup');
    setDrawnCards([]);
    setPickedIndices([]);
    setSavedToast(false);
  };

  const synthesis = useMemo(() => {
    if (phase !== 'result' || drawnCards.length === 0) return null;
    return synthesizeTeaReading({
      spreadId,
      drawnCards,
      astralHouseId: spreadId === 'astral-pyramid' ? astralHouseId : undefined,
      question,
    });
  }, [phase, spreadId, drawnCards, astralHouseId, question]);

  const readerPrompts = useMemo(() => {
    if (!synthesis || drawnCards.length === 0) return null;
    return buildTeaLeafReaderPrompt({
      spreadName: spreadMeta.name,
      question,
      astralHouseId: spreadId === 'astral-pyramid' ? astralHouseId : undefined,
      drawnCards,
      synthesis,
    });
  }, [synthesis, drawnCards, spreadMeta.name, question, spreadId, astralHouseId]);

  const saveReading = () => {
    if (drawnCards.length === 0) return;
    const item: SavedTeaReading = {
      id: `tl-${Date.now()}`,
      timestamp: new Date().toLocaleString('vi-VN'),
      spreadId,
      spreadName: spreadMeta.name,
      astralHouseId: spreadId === 'astral-pyramid' ? astralHouseId : undefined,
      question: question.trim() || '(Xem tổng quan)',
      cardIds: drawnCards.map((d) => d.card.id),
    };
    const next = [item, ...history].slice(0, 25);
    setHistory(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2400);
  };

  const loadSaved = (item: SavedTeaReading) => {
    setSpreadId(item.spreadId);
    if (item.astralHouseId) setAstralHouseId(item.astralHouseId);
    setQuestion(item.question === '(Xem tổng quan)' ? '' : item.question);
    const months = getClockwiseMonthsFromNow();
    const isFullYear = item.spreadId === 'coming-year' && item.cardIds.length > 12;
    if (item.spreadId === 'coming-year') setYearMode(isFullYear ? 'full-48' : 'compact-12');

    const rebuilt: DrawnTeaCard[] = item.cardIds
      .map<DrawnTeaCard | null>((cid, idx) => {
        const card = TEA_SYMBOL_BY_ID[cid];
        if (!card) return null;
        if (item.spreadId === 'coming-year') {
          const per = isFullYear ? 4 : 1;
          const mIdx = Math.floor(idx / per);
          const w = (idx % per) + 1;
          return {
            card,
            slotLabel: per === 1 ? `${months[mIdx]?.nameVi ?? `Thg ${mIdx + 1}`} (Trọng tâm)` : `${months[mIdx]?.nameVi ?? `Thg ${mIdx + 1}`} • Tuần ${w}`,
            tier: mIdx + 1,
            subIndex: w,
          };
        }
        const meta =
          item.spreadId === 'astral-pyramid'
            ? { slotLabel: `Lá ${idx + 1}`, tier: idx < 2 ? 1 : idx < 5 ? 2 : 3 }
            : { slotLabel: `Vị trí ${idx + 1}`, tier: idx + 1 };
        return { card, ...meta };
      })
      .filter((x): x is DrawnTeaCard => x !== null);

    setDrawnCards(rebuilt);
    setSelectedCardIdx(0);
    setSelectedYearMonthSlot(1);
    setPhase('result');
    setShowHistory(false);
  };

  const deleteHistory = (id: string) => {
    const next = history.filter((h) => h.id !== id);
    setHistory(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const activeCard = drawnCards[selectedCardIdx] ?? drawnCards[0];
  const activeHouse = ASTRAL_HOUSE_BY_ID[astralHouseId];

  // Cards visible for selected month in Coming Year spread
  const activeMonthCards = useMemo(() => {
    if (spreadId !== 'coming-year') return [];
    return drawnCards
      .map((dc, globalIdx) => ({ dc, globalIdx }))
      .filter((x) => x.dc.tier === selectedYearMonthSlot);
  }, [spreadId, drawnCards, selectedYearMonthSlot]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif-display text-3xl font-semibold text-[#f7e7c4] tracking-wide flex items-center gap-2.5">
            <Coffee className="w-7 h-7 text-[#c8a258]" />
            Xem Bài Trà Lá (Tea Leaf Fortune)
          </h2>
          <p className="text-sm text-[#94a3b8] mt-1">
            Chuẩn hệ Rae Hepburn & Tasseography: 6 Nhà Astral House • 12 Tháng • 90+ Biểu Tượng Tròn • Luật Âm–Dương & Tương Tác Lân Cận
          </p>
        </div>
        <div className="flex items-center gap-2">
          {phase !== 'setup' && (
            <button
              onClick={resetReading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2d3244] bg-[#131622] px-3.5 py-2 text-xs font-medium text-[#cbd5e1] hover:border-[#c8a258]/60 hover:text-[#f7e7c4] transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Trải bài mới
            </button>
          )}
          <button
            onClick={() => setShowHistory((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#2d3244] bg-[#131622] px-3.5 py-2 text-xs font-medium text-[#cbd5e1] hover:border-[#c8a258]/60 hover:text-[#f7e7c4] transition cursor-pointer"
          >
            <History className="w-3.5 h-3.5 text-[#c8a258]" />
            Lịch sử ({history.length})
          </button>
        </div>
      </div>

      {/* Saved History Drawer */}
      {showHistory && (
        <div className="rounded-2xl border border-[#2b2f42] bg-[#10131e] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#f7e7c4]">Lịch sử xem Trà Lá đã lưu</h3>
            <button onClick={() => setShowHistory(false)} className="text-xs text-[#94a3b8] hover:text-white cursor-pointer">
              Đóng
            </button>
          </div>
          {history.length === 0 ? (
            <p className="text-xs text-[#64748b] py-2">Chưa có trải bài Trà Lá nào được lưu.</p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {history.map((item) => (
                <div key={item.id} className="rounded-xl border border-[#232738] bg-[#151927] p-3 flex flex-col justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-[#94a3b8]">{item.timestamp}</div>
                    <p className="text-xs font-semibold text-[#f7e7c4] mt-0.5">{item.spreadName}</p>
                    <p className="text-xs text-[#cbd5e1] mt-0.5 line-clamp-2">{item.question}</p>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-[#232738]">
                    <button onClick={() => loadSaved(item)} className="text-xs text-[#e5c176] hover:underline cursor-pointer">
                      Mở lại
                    </button>
                    <button onClick={() => deleteHistory(item.id)} className="text-[#64748b] hover:text-rose-400 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PHASE 1: SETUP */}
      {phase === 'setup' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Spread & Options */}
          <div className="lg:col-span-7 space-y-5 rounded-2xl border border-[#252838] bg-[#10131e]/90 p-5 sm:p-6">
            {/* If Astral Pyramid: Pick 1 of 6 Astral Houses */}
            {spreadId === 'astral-pyramid' && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#c8a258] mb-2.5">
                  1. Chọn 1 trong 6 Nhà Chủ Đề (Astral House) đặt ở đỉnh Kim Tự Tháp
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {ASTRAL_HOUSES.map((h) => {
                    const active = astralHouseId === h.id;
                    return (
                      <button
                        key={h.id}
                        onClick={() => setAstralHouseId(h.id)}
                        className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                          active
                            ? 'border-[#c8a258] bg-[#c8a258]/15'
                            : 'border-[#25293a] bg-[#141724] hover:border-[#3c435e]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-lg" style={{ color: h.accent }}>{h.symbol}</span>
                          <div>
                            <div className="text-xs font-bold text-[#f7e7c4]">{h.nameVi}</div>
                            <div className="text-[10px] text-[#94a3b8]">{h.nameEn}</div>
                          </div>
                        </div>
                        <p className="text-[11px] text-[#94a3b8] mt-1.5 line-clamp-2">{h.tagline}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* If Coming Year: Choose 12 compact vs 48 full weekly */}
            {spreadId === 'coming-year' && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#c8a258]">
                  Chế độ Vòng Tròn 12 Tháng (Bắt đầu từ {clockwiseMonths[0].nameVi})
                </label>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <button
                    onClick={() => setYearMode('full-48')}
                    className={`rounded-xl border p-3 text-left cursor-pointer ${
                      yearMode === 'full-48'
                        ? 'border-[#c8a258] bg-[#c8a258]/15 text-[#f7e7c4]'
                        : 'border-[#25293a] bg-[#141724] text-[#94a3b8]'
                    }`}
                  >
                    <div className="text-xs font-bold">Chuẩn gốc: 48 Lá (4 tuần / tháng)</div>
                    <div className="text-[11px] opacity-80 mt-0.5">Đúng luật Rae Hepburn: mỗi tháng lật 4 lá soi từng tuần</div>
                  </button>
                  <button
                    onClick={() => setYearMode('compact-12')}
                    className={`rounded-xl border p-3 text-left cursor-pointer ${
                      yearMode === 'compact-12'
                        ? 'border-[#c8a258] bg-[#c8a258]/15 text-[#f7e7c4]'
                        : 'border-[#25293a] bg-[#141724] text-[#94a3b8]'
                    }`}
                  >
                    <div className="text-xs font-bold">Bản gọn: 12 Lá (1 lá trọng tâm / tháng)</div>
                    <div className="text-[11px] opacity-80 mt-0.5">Nhanh gọn, tự tay bốc từng tháng trong năm tới</div>
                  </button>
                </div>
              </div>
            )}

            {/* Question Input */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#c8a258] mb-2">
                2. Câu hỏi hoặc điều bạn đang quan tâm nhất
              </label>
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                rows={3}
                placeholder="VD: Từ giờ tới cuối quý tài chính của tôi có khoản thu đột biến nào không, cần tránh rủi ro gì?"
                className="w-full rounded-xl border border-[#2a2e42] bg-[#0b0d15] px-4 py-3 text-sm text-[#f1ece1] placeholder-[#525b75] focus:border-[#c8a258] focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {QUICK_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => setQuestion(q)}
                    className="text-[11px] rounded-lg border border-[#23273a] bg-[#141724] px-2.5 py-1 text-[#94a3b8] hover:border-[#c8a258]/50 hover:text-[#f7e7c4] transition text-left cursor-pointer"
                  >
                    + {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#202434]">
              {canManualPick && (
                <button
                  onClick={startManualPicking}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#c8a258] to-[#a7823d] px-5 py-3 text-sm font-semibold text-[#0b0d15] shadow-lg shadow-[#c8a258]/15 hover:brightness-110 transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  Khuấy túi bài & Tự tay bốc ({targetPickCount} lá)
                </button>
              )}
              <button
                onClick={quickDeal}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition cursor-pointer ${
                  canManualPick
                    ? 'border border-[#353b52] bg-[#161a29] text-[#e2e8f0] hover:border-[#c8a258]/60 hover:text-[#f7e7c4]'
                    : 'bg-gradient-to-r from-[#c8a258] to-[#a7823d] text-[#0b0d15] hover:brightness-110'
                }`}
              >
                <Shuffle className="w-4 h-4" />
                Khuấy & Rút nhanh ngay ({targetPickCount} lá)
              </button>
            </div>
          </div>

          {/* Right: 4 Authentic Spreads */}
          <div className="lg:col-span-5 space-y-3 rounded-2xl border border-[#252838] bg-[#10131e]/90 p-5 sm:p-6">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#c8a258]">
              3. Chọn phương pháp trải bài Trà Lá chuẩn
            </label>
            <div className="space-y-2.5">
              {TEA_SPREADS.map((sp) => {
                const active = sp.id === spreadId;
                return (
                  <button
                    key={sp.id}
                    onClick={() => setSpreadId(sp.id)}
                    className={`w-full text-left rounded-xl border p-3.5 transition cursor-pointer ${
                      active
                        ? 'border-[#c8a258] bg-[#c8a258]/10'
                        : 'border-[#232738] bg-[#141724] hover:border-[#3a405a]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#f7e7c4]">{sp.name}</span>
                    </div>
                    <span className="inline-block mt-1 rounded-full bg-[#1e2233] px-2.5 py-0.5 text-[10px] font-mono-tech text-[#c8a258]">
                      {sp.cardCountLabel}
                    </span>
                    <p className="text-xs text-[#94a3b8] mt-1.5 leading-relaxed">{sp.description}</p>
                    <p className="text-[11px] text-[#64748b] mt-1">Phù hợp: {sp.bestFor}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* PHASE 2: INTERACTIVE ROUND CARD PICKING FROM STIRRED POUCH */}
      {phase === 'picking' && (
        <div className="rounded-2xl border border-[#252838] bg-[#10131e]/90 p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#202434] pb-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-[#c8a258] font-semibold">
                {spreadMeta.name} • Đã bốc {drawnCards.length}/{targetPickCount} lá tròn
              </p>
              <h3 className="text-lg font-semibold text-[#f7e7c4] mt-0.5">
                {drawnCards.length < targetPickCount
                  ? `Chọn 1 lá tròn cho: ${buildSlotMeta(drawnCards.length).slotLabel}`
                  : 'Đã rút đủ — đang xếp bàn trà...'}
              </h3>
              <p className="text-xs text-[#94a3b8] mt-0.5">
                Chuẩn luật Trà Lá: bài tròn được khuấy đều trong túi lụa vàng thay vì xào vuông như Tarot.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleStirPouch}
                disabled={isStirring}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#2d3244] bg-[#151927] px-3 py-2 text-xs font-medium text-[#e2e8f0] hover:border-[#c8a258] cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5 text-[#c8a258]" />
                {isStirring ? 'Đang khuấy...' : 'Khuấy lại túi bài'}
              </button>
              <button
                onClick={quickDeal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#c8a258]/20 border border-[#c8a258]/50 px-3 py-2 text-xs font-medium text-[#f7e7c4] hover:bg-[#c8a258]/30 cursor-pointer"
              >
                Rút nhanh phần còn lại
              </button>
            </div>
          </div>

          {/* Grid of circular face-down medallions */}
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3 justify-items-center">
            {Array.from({ length: 24 }, (_, idx) => {
              const isPicked = pickedIndices.includes(idx);
              return (
                <button
                  key={idx}
                  disabled={isPicked || isStirring}
                  onClick={() => pickRoundCard(idx)}
                  className={`transition-all duration-200 ${
                    isStirring ? 'animate-shuffle' : ''
                  } ${
                    isPicked
                      ? 'opacity-15 scale-75 cursor-default'
                      : 'hover:-translate-y-2 hover:scale-105 cursor-pointer'
                  }`}
                >
                  <TeaLeafCardBack size={92} />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* PHASE 3: AUTHENTIC SPREAD LAYOUT & CANDID READER ANALYSIS */}
      {phase === 'result' && synthesis && activeCard && (
        <div className="space-y-6">
          {/* Spread Table */}
          <div className="rounded-2xl border border-[#252838] bg-[#0d1019] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#c8a258]">
                  {spreadMeta.name}
                  {spreadId === 'astral-pyramid' ? ` • Nhà ${activeHouse.nameVi}` : ''}
                </span>
                {question.trim() && (
                  <p className="text-sm text-[#e2e8f0] mt-1 italic">“{question.trim()}”</p>
                )}
              </div>
              <button
                onClick={saveReading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#c8a258]/50 bg-[#c8a258]/15 px-3.5 py-2 text-xs font-medium text-[#f7e7c4] hover:bg-[#c8a258]/25 transition cursor-pointer"
              >
                <BookmarkCheck className="w-3.5 h-3.5" />
                {savedToast ? 'Đã lưu!' : 'Lưu trải bài này'}
              </button>
            </div>

            {/* LAYOUT A: ASTRAL HOUSE PYRAMID (1 Apex + 2 + 3 + 4) */}
            {spreadId === 'astral-pyramid' && (
              <div className="space-y-5 py-2">
                {/* Apex Astral House */}
                <div className="flex flex-col items-center">
                  <AstralHouseMedallion house={activeHouse} size={142} />
                  <span className="text-[11px] text-[#94a3b8] mt-1.5">{activeHouse.focus}</span>
                </div>

                {[
                  { tier: 1, title: 'Tầng 1 — Hiện tại & 1–2 tuần tới (2 lá)' },
                  { tier: 2, title: 'Tầng 2 — Diễn biến trung hạn 1–2 tháng (3 lá)' },
                  { tier: 3, title: 'Tầng 3 — Kết cục & Dư âm 3–6 tháng (4 lá)' },
                ].map((row) => (
                  <div key={row.tier} className="space-y-2.5">
                    <p className="text-center text-[11px] font-semibold uppercase tracking-wider text-[#c8a258]/90">
                      {row.title}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-4">
                      {drawnCards.map((dc, idx) =>
                        dc.tier === row.tier ? (
                          <button
                            key={idx}
                            onClick={() => setSelectedCardIdx(idx)}
                            className="group flex flex-col items-center cursor-pointer"
                          >
                            <TeaLeafCardVisual
                              card={dc.card}
                              size="sm"
                              selected={selectedCardIdx === idx}
                            />
                            <span className="mt-1.5 text-[11px] text-[#cbd5e1] max-w-[120px] line-clamp-1">
                              {dc.card.shortOracle}
                            </span>
                          </button>
                        ) : null
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* LAYOUT B: COMING YEAR 12-MONTH CLOCKWORK */}
            {spreadId === 'coming-year' && (
              <div className="space-y-5">
                <p className="text-xs text-[#94a3b8]">
                  Bấm vào từng tháng theo chiều kim đồng hồ (bắt đầu từ <strong className="text-[#f7e7c4]">{clockwiseMonths[0].nameVi}</strong>) để xem chi tiết các lá Trà Lá trong tháng đó:
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                  {clockwiseMonths.map((m, i) => {
                    const slotNum = i + 1;
                    const monthCards = drawnCards.filter((d) => d.tier === slotNum);
                    const pos = monthCards.filter((d) => d.card.polarity === 'positive').length;
                    const warn = monthCards.filter((d) => d.card.polarity === 'caution').length;
                    const active = selectedYearMonthSlot === slotNum;
                    return (
                      <button
                        key={m.month}
                        onClick={() => {
                          setSelectedYearMonthSlot(slotNum);
                          const firstIdx = drawnCards.findIndex((d) => d.tier === slotNum);
                          if (firstIdx >= 0) setSelectedCardIdx(firstIdx);
                        }}
                        className={`rounded-xl border p-2.5 text-left transition cursor-pointer ${
                          active
                            ? 'border-[#c8a258] bg-[#c8a258]/15'
                            : 'border-[#232738] bg-[#131724] hover:border-[#3c435e]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#f7e7c4]">{m.nameVi}</span>
                          <span className="text-sm">{monthCards[0]?.card.motif}</span>
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-[10px]">
                          <span className="text-emerald-400">+{pos} cát</span>
                          {warn > 0 && <span className="text-rose-400">• {warn} lưu ý</span>}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Month Cards */}
                <div className="rounded-xl border border-[#232738] bg-[#111420] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-[#f7e7c4]">
                      Chi tiết {clockwiseMonths[selectedYearMonthSlot - 1]?.nameVi} —{' '}
                      <span className="text-xs font-normal text-[#94a3b8]">
                        {clockwiseMonths[selectedYearMonthSlot - 1]?.seasonNote}
                      </span>
                    </h4>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-5">
                    {activeMonthCards.map(({ dc, globalIdx }) => (
                      <button
                        key={globalIdx}
                        onClick={() => setSelectedCardIdx(globalIdx)}
                        className="group flex flex-col items-center cursor-pointer"
                      >
                        <span className="text-[11px] font-semibold text-[#c8a258] mb-1.5">
                          {dc.slotLabel}
                        </span>
                        <TeaLeafCardVisual
                          card={dc.card}
                          size="md"
                          selected={selectedCardIdx === globalIdx}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* LAYOUT C: COMING WEEK (7) OR QUICK THREE (3) */}
            {(spreadId === 'coming-week' || spreadId === 'quick-three') && (
              <div className="flex flex-wrap items-center justify-center gap-5 py-2">
                {drawnCards.map((dc, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedCardIdx(idx)}
                    className="group flex flex-col items-center cursor-pointer"
                  >
                    <span className="text-[11px] font-semibold text-[#c8a258] mb-2">
                      {dc.slotLabel}
                    </span>
                    <TeaLeafCardVisual
                      card={dc.card}
                      size={spreadId === 'quick-three' ? 'md' : 'sm'}
                      selected={selectedCardIdx === idx}
                    />
                    <span className="mt-1.5 text-[11px] text-[#cbd5e1] max-w-[140px] text-center line-clamp-2">
                      {dc.card.shortOracle}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 2-Column Deep Dive: Left Selected Symbol | Right Overall Verdict + Reader */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left: Selected Symbol Inspector */}
            <div className="lg:col-span-5 rounded-2xl border border-[#252838] bg-[#10131e] p-5 sm:p-6 space-y-4">
              <div className="flex flex-col items-center text-center space-y-3">
                <span className="rounded-full bg-[#c8a258]/15 border border-[#c8a258]/40 px-3 py-0.5 text-[11px] font-semibold text-[#f7e7c4]">
                  {activeCard.slotLabel}
                </span>
                <TeaLeafCardVisual card={activeCard.card} size="lg" selected />
                <div>
                  <h3 className="font-serif-display text-2xl font-bold text-[#f7e7c4]">
                    {activeCard.card.nameVi} ({activeCard.card.nameEn})
                  </h3>
                  <p className="text-xs text-[#c8a258] mt-1 font-medium">
                    “{activeCard.card.shortOracle}”
                  </p>
                  <span className="inline-block mt-1.5 rounded bg-[#1a1e2e] px-2.5 py-0.5 text-[11px] text-[#94a3b8]">
                    Nhóm biểu tượng: {activeCard.card.category}
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-[#202434] text-xs leading-relaxed">
                <div>
                  <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#94a3b8] mb-1">
                    Giải mã thực tế
                  </h4>
                  <p className="text-sm text-[#ece7dc] leading-relaxed">
                    {activeCard.card.realisticMeaning}
                  </p>
                </div>

                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-300 mb-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Điểm mù / Cảnh báo thẳng
                  </div>
                  <p className="text-rose-100/90">{activeCard.card.hardTruth}</p>
                </div>

                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300 mb-1">
                    <Target className="w-3.5 h-3.5" /> Hành động cụ thể
                  </div>
                  <p className="text-emerald-100/90">{activeCard.card.action}</p>
                </div>
              </div>
            </div>

            {/* Right: Overall Verdict + Reader + Proximity Rules */}
            <div className="lg:col-span-7 rounded-2xl border border-[#c8a258]/35 bg-[#10131e] p-5 sm:p-6 space-y-5">
              <div className="flex items-center gap-2 border-b border-[#222638] pb-3">
                <Eye className="w-5 h-5 text-[#c8a258]" />
                <h3 className="font-serif-display text-2xl font-bold text-[#f7e7c4]">
                  Tổng Hợp Trà Lá Thực Tế
                </h3>
              </div>

              {/* Decisive Verdict */}
              <div className="rounded-xl border border-[#c8a258]/40 bg-gradient-to-br from-[#1d1810] via-[#141724] to-[#10131e] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      synthesis.verdictBadge === 'CÁT LỢI / THUẬN ĐÀ'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : synthesis.verdictBadge === 'CƠ HỘI KÈM ĐIỀU KIỆN'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : synthesis.verdictBadge === 'CẦN THẬN TRỌNG / CHỜ NHỊP'
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    }`}
                  >
                    CHỐT: {synthesis.verdictBadge}
                  </span>
                  <span className="font-mono-tech text-xs text-[#94a3b8]">
                    Chỉ số: <strong className="text-[#f7e7c4]">{synthesis.score > 0 ? `+${synthesis.score}` : synthesis.score}/100</strong>
                  </span>
                </div>
                <p className="text-sm text-[#ece7dc] leading-relaxed">{synthesis.directVerdict}</p>
                <p className="text-xs text-[#cbd5e1] pt-2 border-t border-[#2a2d3d] leading-relaxed">
                  {synthesis.timelineSummary}
                </p>
              </div>

              {/* Unified Seamless Reader */}
              {readerPrompts && (
                <AIReaderPanel
                  key={`${spreadId}-${drawnCards.map((d) => d.card.id).join('-')}-${question}`}
                  title="Reader — Luận trực tiếp trải bài Trà Lá của bạn"
                  subtitle="Kết nối toàn bộ các biểu tượng Trà Lá theo luật Lân cận & Âm–Dương để trả lời thẳng câu hỏi của bạn"
                  systemPrompt={readerPrompts.system}
                  initialUserPrompt={readerPrompts.user}
                  onLocalGenerate={() =>
                    generateLocalTeaLeafReading({
                      spreadName: spreadMeta.name,
                      question,
                      astralHouseId: spreadId === 'astral-pyramid' ? astralHouseId : undefined,
                      drawnCards,
                      synthesis,
                    })
                  }
                  onLocalFollowUp={(fq) =>
                    generateLocalTeaLeafReading({
                      spreadName: spreadMeta.name,
                      question: fq,
                      astralHouseId: spreadId === 'astral-pyramid' ? astralHouseId : undefined,
                      drawnCards,
                      synthesis,
                    })
                  }
                  followUpPlaceholder="Hỏi xoáy thêm Reader về lá biểu tượng hoặc tháng/ngày cụ thể..."
                />
              )}

              {/* Yin & Yang Balance */}
              <div className="rounded-xl border border-[#232738] bg-[#141724] p-4 space-y-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#c8a258]">
                  Cân bằng Âm – Dương (Luật Rae Hepburn)
                </span>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-[#0d1019] p-2 border border-emerald-500/20">
                    <div className="text-[11px] text-emerald-300">Dương / Cát</div>
                    <div className="text-base font-bold font-mono-tech text-[#f7e7c4]">{synthesis.positiveCount}</div>
                  </div>
                  <div className="rounded-lg bg-[#0d1019] p-2 border border-rose-500/20">
                    <div className="text-[11px] text-rose-300">Âm / Cảnh báo</div>
                    <div className="text-base font-bold font-mono-tech text-[#f7e7c4]">{synthesis.cautionCount}</div>
                  </div>
                  <div className="rounded-lg bg-[#0d1019] p-2 border border-[#25293a]">
                    <div className="text-[11px] text-[#94a3b8]">Trung tính</div>
                    <div className="text-base font-bold font-mono-tech text-[#f7e7c4]">{synthesis.neutralCount}</div>
                  </div>
                </div>
                <p className="text-xs text-[#cbd5e1] leading-relaxed">{synthesis.yinYangNote}</p>
              </div>

              {/* Proximity Cluster Interactions */}
              {synthesis.proximityPairs.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#c8a258]">
                    Tương tác biểu tượng đứng cạnh nhau (Luật Lân Cận)
                  </h4>
                  {synthesis.proximityPairs.map((p, i) => (
                    <div key={i} className="rounded-xl border border-[#232738] bg-[#131623] p-3 text-xs space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[#ece7dc]">{p.pairLabel}</span>
                        <span className="rounded-full bg-[#1e2233] px-2 py-0.5 text-[10px] font-semibold text-[#e5c176]">
                          {p.interactionType}
                        </span>
                      </div>
                      <p className="text-[#94a3b8] leading-relaxed">{p.explanation}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Concrete Action Checklist */}
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4 space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Việc cần làm thực tế ngay
                </h4>
                <ul className="space-y-1.5 text-xs text-emerald-100/90 leading-relaxed">
                  {synthesis.actionSteps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-emerald-400 font-mono-tech">{i + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
