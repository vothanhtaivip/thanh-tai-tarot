import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  CheckCircle2,
  Eye,
  Flame,
  History,
  RotateCcw,
  Scissors,
  Shuffle,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import {
  FULL_TAROT_DECK,
  TAROT_BY_ID,
  TAROT_SPREADS,
  type DrawnCard,
  type SavedTarotReading,
  type SpreadDefinition,
  type TarotCard,
  type TarotContext,
  type ToneMode,
} from '../data/tarot';
import {
  CONTEXT_LABELS,
  cutDeck,
  rollReversed,
  shuffleDeck,
  synthesizeReading,
} from '../engines/tarotEngine';
import { type AIConfig, buildTarotReaderPrompt } from '../engines/aiReader';
import { answerLocalTarotFollowUp, generateLocalTarotReading } from '../engines/localSmartReader';
import { AIReaderPanel } from './AIReaderPanel';

interface TarotStudioProps {
  aiConfig: AIConfig;
  onOpenAISettings: () => void;
}

const QUICK_QUESTIONS: Record<TarotContext, string[]> = {
  general: [
    'Giai đoạn 3 tháng tới tôi cần tập trung nhất vào điều gì và tránh bẫy nào?',
    'Điều gì đang thực sự cản trở tiến độ của tôi lúc này?',
  ],
  love: [
    'Mối quan hệ này có đáng để tiếp tục đầu tư nghiêm túc không?',
    'Đối phương đang thực sự nghĩ gì và có điểm mù nào tôi đang tự tô hồng?',
  ],
  career: [
    'Lúc này nên ở lại củng cố hay chủ động tìm cơ hội nhảy việc?',
    'Dự án/hướng đi hiện tại có khả năng mang lại bước ngoặt thật không?',
  ],
  finance: [
    'Tài chính 3 tháng tới cần phòng thủ rủi ro nào và tối ưu nguồn thu ra sao?',
    'Khoản đầu tư/chi tiêu lớn tôi đang cân nhắc có thực sự sáng suốt?',
  ],
  decision: [
    'Giữa phương án an toàn và phương án mạo hiểm hơn, đâu là bước đi hợp lý lúc này?',
    'Tôi có đang thiếu dữ kiện quan trọng nào trước khi chốt quyết định này không?',
  ],
};

const STORAGE_KEY = 'huyen_tuong_tarot_history_v1';

function loadHistory(): SavedTarotReading[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export const TarotStudio: React.FC<TarotStudioProps> = ({ aiConfig, onOpenAISettings }) => {
  const [context, setContext] = useState<TarotContext>('general');
  const [tone, setTone] = useState<ToneMode>('realistic');
  const [question, setQuestion] = useState('');
  const [spreadId, setSpreadId] = useState<string>('three-card-reality');
  const [allowReversed, setAllowReversed] = useState(true);

  const [deck, setDeck] = useState<TarotCard[]>(() => shuffleDeck(FULL_TAROT_DECK));
  const [isShuffling, setIsShuffling] = useState(false);
  const [cutRatio, setCutRatio] = useState(50);
  const [showCutControl, setShowCutControl] = useState(false);

  const [phase, setPhase] = useState<'setup' | 'picking' | 'result'>('setup');
  const [drawnCards, setDrawnCards] = useState<DrawnCard[]>([]);
  const [pickedDeckIndices, setPickedDeckIndices] = useState<number[]>([]);
  const [selectedCardIdx, setSelectedCardIdx] = useState<number>(0);

  const [history, setHistory] = useState<SavedTarotReading[]>(loadHistory);
  const [showHistory, setShowHistory] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const spread: SpreadDefinition = useMemo(
    () => TAROT_SPREADS.find((s) => s.id === spreadId) ?? TAROT_SPREADS[1],
    [spreadId]
  );

  // Display 24 interactive cards from the shuffled 78-card deck for smooth picking
  const pickableIndices = useMemo(() => {
    const count = Math.min(28, deck.length);
    return Array.from({ length: count }, (_, i) => i);
  }, [deck]);

  const handleShuffle = () => {
    setIsShuffling(true);
    setTimeout(() => {
      setDeck(shuffleDeck(FULL_TAROT_DECK));
      setIsShuffling(false);
    }, 520);
  };

  const handleCutDeck = () => {
    setDeck((prev) => cutDeck(prev, cutRatio / 100));
    setShowCutControl(false);
  };

  const startPicking = () => {
    setDeck(shuffleDeck(FULL_TAROT_DECK));
    setDrawnCards([]);
    setPickedDeckIndices([]);
    setSelectedCardIdx(0);
    setSavedToast(false);
    setPhase('picking');
  };

  const pickCardFromDeck = (deckIdx: number) => {
    if (pickedDeckIndices.includes(deckIdx)) return;
    if (drawnCards.length >= spread.cardCount) return;

    const card = deck[deckIdx];
    const pos = spread.positions[drawnCards.length];
    const nextDrawn: DrawnCard = {
      card,
      position: pos,
      isReversed: rollReversed(allowReversed),
      isRevealed: true,
    };

    const updated = [...drawnCards, nextDrawn];
    setPickedDeckIndices((prev) => [...prev, deckIdx]);
    setDrawnCards(updated);

    if (updated.length === spread.cardCount) {
      setTimeout(() => {
        setSelectedCardIdx(0);
        setPhase('result');
      }, 320);
    }
  };

  const quickDrawAll = () => {
    const fresh = shuffleDeck(FULL_TAROT_DECK);
    const drawn: DrawnCard[] = spread.positions.map((pos, idx) => ({
      card: fresh[idx],
      position: pos,
      isReversed: rollReversed(allowReversed),
      isRevealed: true,
    }));
    setDeck(fresh);
    setDrawnCards(drawn);
    setSelectedCardIdx(0);
    setSavedToast(false);
    setPhase('result');
  };

  const resetReading = () => {
    setPhase('setup');
    setDrawnCards([]);
    setPickedDeckIndices([]);
    setSavedToast(false);
  };

  const synthesis = useMemo(() => {
    if (phase !== 'result' || drawnCards.length === 0) return null;
    return synthesizeReading(drawnCards, context, question, tone);
  }, [phase, drawnCards, context, question, tone]);

  const aiPrompts = useMemo(() => {
    if (!synthesis || drawnCards.length === 0) return null;
    return buildTarotReaderPrompt({
      question,
      context,
      tone,
      spread,
      drawnCards,
      synthesis,
    });
  }, [synthesis, drawnCards, question, context, tone, spread]);

  const saveCurrentReading = () => {
    if (drawnCards.length === 0) return;
    const item: SavedTarotReading = {
      id: `tr-${Date.now()}`,
      timestamp: new Date().toLocaleString('vi-VN'),
      question: question.trim() || '(Không nhập câu hỏi cụ thể)',
      context,
      tone,
      spreadId: spread.id,
      spreadName: spread.name,
      cards: drawnCards.map((dc) => ({
        cardId: dc.card.id,
        positionIndex: dc.position.index,
        isReversed: dc.isReversed,
      })),
    };
    const next = [item, ...history].slice(0, 30);
    setHistory(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const loadSavedReading = (item: SavedTarotReading) => {
    const targetSpread = TAROT_SPREADS.find((s) => s.id === item.spreadId) ?? TAROT_SPREADS[0];
    setSpreadId(targetSpread.id);
    setContext(item.context);
    setTone(item.tone);
    setQuestion(item.question === '(Không nhập câu hỏi cụ thể)' ? '' : item.question);
    const reconstructed: DrawnCard[] = item.cards
      .map((c) => {
        const card = TAROT_BY_ID[c.cardId];
        const position = targetSpread.positions[c.positionIndex];
        if (!card || !position) return null;
        return { card, position, isReversed: c.isReversed, isRevealed: true };
      })
      .filter((x): x is DrawnCard => x !== null);
    setDrawnCards(reconstructed);
    setSelectedCardIdx(0);
    setPhase('result');
    setShowHistory(false);
  };

  const deleteHistoryItem = (id: string) => {
    const next = history.filter((h) => h.id !== id);
    setHistory(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const activeDrawn = drawnCards[selectedCardIdx] ?? drawnCards[0];

  return (
    <div className="space-y-6">
      {/* Top Bar: Title + History button */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif-display text-3xl font-semibold text-[#f7e7c4] tracking-wide">
            Trải Bài Tarot Rider-Waite-Smith
          </h2>
          <p className="text-sm text-[#94a3b8] mt-1">
            78 lá chuẩn nguyên bản 1909 • Luật Elemental Dignities (Golden Dawn) • Tư vấn thẳng thắn theo ngữ cảnh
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

      {/* History Drawer */}
      {showHistory && (
        <div className="rounded-2xl border border-[#2b2f42] bg-[#10131e] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#f7e7c4]">Lịch sử trải bài đã lưu (Local)</h3>
            <button
              onClick={() => setShowHistory(false)}
              className="text-xs text-[#94a3b8] hover:text-white cursor-pointer"
            >
              Đóng
            </button>
          </div>
          {history.length === 0 ? (
            <p className="text-xs text-[#64748b] py-2">Chưa có trải bài nào được lưu.</p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#232738] bg-[#151927] p-3 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-[#94a3b8]">
                      <span>{item.timestamp}</span>
                      <span className="text-[#c8a258]">{CONTEXT_LABELS[item.context]}</span>
                    </div>
                    <p className="text-xs font-medium text-[#ece7dc] mt-1 line-clamp-2">
                      {item.question}
                    </p>
                    <p className="text-[11px] text-[#64748b] mt-0.5">{item.spreadName}</p>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-[#232738]">
                    <button
                      onClick={() => loadSavedReading(item)}
                      className="text-xs font-medium text-[#e5c176] hover:underline cursor-pointer"
                    >
                      Mở lại kết quả
                    </button>
                    <button
                      onClick={() => deleteHistoryItem(item.id)}
                      className="text-[#64748b] hover:text-rose-400 cursor-pointer"
                      title="Xóa"
                    >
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
          {/* Left: Context, Question & Rules */}
          <div className="lg:col-span-7 space-y-5 rounded-2xl border border-[#252838] bg-[#10131e]/90 p-5 sm:p-6">
            {/* Context Selector */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#c8a258] mb-2.5">
                1. Chọn ngữ cảnh thực tế
              </label>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(CONTEXT_LABELS) as TarotContext[]).map((ctx) => (
                  <button
                    key={ctx}
                    onClick={() => setContext(ctx)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-medium transition cursor-pointer border ${
                      context === ctx
                        ? 'border-[#c8a258] bg-[#c8a258]/15 text-[#f7e7c4]'
                        : 'border-[#25293a] bg-[#151826] text-[#94a3b8] hover:border-[#3c425c] hover:text-[#ece7dc]'
                    }`}
                  >
                    {CONTEXT_LABELS[ctx]}
                  </button>
                ))}
              </div>
            </div>

            {/* Question Input */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#c8a258] mb-2">
                2. Câu hỏi cụ thể của bạn (càng rõ ràng, luận giải càng sát)
              </label>
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                rows={3}
                placeholder="Ví dụ: Tôi đang phân vân có nên rời công ty hiện tại trong quý tới không, cần lưu ý rủi ro gì?"
                className="w-full rounded-xl border border-[#2a2e42] bg-[#0b0d15] px-4 py-3 text-sm text-[#f1ece1] placeholder-[#525b75] focus:border-[#c8a258] focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {QUICK_QUESTIONS[context].map((q) => (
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

            {/* Authentic Rules & Tone */}
            <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-[#202434]">
              <div className="space-y-2">
                <span className="block text-xs font-semibold uppercase tracking-wider text-[#c8a258]">
                  Giọng điệu tư vấn
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setTone('realistic')}
                    className={`rounded-xl px-3 py-2 text-xs font-medium border transition cursor-pointer ${
                      tone === 'realistic'
                        ? 'border-[#c8a258] bg-[#c8a258]/15 text-[#f7e7c4]'
                        : 'border-[#25293a] bg-[#151826] text-[#94a3b8]'
                    }`}
                  >
                    Thẳng thắn thực tế
                  </button>
                  <button
                    onClick={() => setTone('sharp')}
                    className={`rounded-xl px-3 py-2 text-xs font-medium border transition cursor-pointer ${
                      tone === 'sharp'
                        ? 'border-rose-400/70 bg-rose-500/15 text-rose-200'
                        : 'border-[#25293a] bg-[#151826] text-[#94a3b8]'
                    }`}
                  >
                    Sắc bén / Gắt nhẹ
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold uppercase tracking-wider text-[#c8a258]">
                  Luật rút bài
                </span>
                <label className="flex items-center justify-between rounded-xl border border-[#25293a] bg-[#151826] px-3.5 py-2 cursor-pointer">
                  <span className="text-xs text-[#cbd5e1]">Cho phép lá ngược (Reversed)</span>
                  <input
                    type="checkbox"
                    checked={allowReversed}
                    onChange={(e) => setAllowReversed(e.target.checked)}
                    className="accent-[#c8a258] w-4 h-4"
                  />
                </label>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={startPicking}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#c8a258] to-[#a7823d] px-5 py-3 text-sm font-semibold text-[#0b0d15] shadow-lg shadow-[#c8a258]/15 hover:brightness-110 transition cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Xào bài & Tự tay rút ({spread.cardCount} lá)
              </button>
              <button
                onClick={quickDrawAll}
                className="inline-flex items-center gap-2 rounded-xl border border-[#353b52] bg-[#161a29] px-4 py-3 text-sm font-medium text-[#e2e8f0] hover:border-[#c8a258]/60 hover:text-[#f7e7c4] transition cursor-pointer"
              >
                <Shuffle className="w-4 h-4 text-[#c8a258]" />
                Rút nhanh ngay
              </button>
            </div>
          </div>

          {/* Right: Spread Selector */}
          <div className="lg:col-span-5 space-y-3 rounded-2xl border border-[#252838] bg-[#10131e]/90 p-5 sm:p-6">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#c8a258]">
              3. Chọn kiểu trải bài chuẩn
            </label>
            <div className="space-y-2.5">
              {TAROT_SPREADS.map((sp) => {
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
                      <span className="shrink-0 rounded-full bg-[#1e2233] px-2.5 py-0.5 text-[11px] font-mono-tech text-[#c8a258]">
                        {sp.cardCount} lá
                      </span>
                    </div>
                    <p className="text-xs text-[#94a3b8] mt-1 leading-relaxed">{sp.description}</p>
                    <p className="text-[11px] text-[#64748b] mt-1">
                      Phù hợp: {sp.bestFor}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* PHASE 2: INTERACTIVE SHUFFLE, CUT & PICK */}
      {phase === 'picking' && (
        <div className="rounded-2xl border border-[#252838] bg-[#10131e]/90 p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#202434] pb-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-[#c8a258] font-semibold">
                {spread.name} • Đã rút {drawnCards.length}/{spread.cardCount} lá
              </p>
              <h3 className="text-lg font-semibold text-[#f7e7c4] mt-0.5">
                {drawnCards.length < spread.cardCount
                  ? `Chọn lá cho vị trí ${drawnCards.length + 1}: ${spread.positions[drawnCards.length].title}`
                  : 'Đã rút đủ bài — đang tổng hợp...'}
              </h3>
              {drawnCards.length < spread.cardCount && (
                <p className="text-xs text-[#94a3b8] mt-0.5">
                  {spread.positions[drawnCards.length].role}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleShuffle}
                disabled={isShuffling}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#2d3244] bg-[#151927] px-3 py-2 text-xs font-medium text-[#e2e8f0] hover:border-[#c8a258] cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5 text-[#c8a258]" />
                {isShuffling ? 'Đang xào...' : 'Xào lại'}
              </button>
              <button
                onClick={() => setShowCutControl((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#2d3244] bg-[#151927] px-3 py-2 text-xs font-medium text-[#e2e8f0] hover:border-[#c8a258] cursor-pointer"
              >
                <Scissors className="w-3.5 h-3.5 text-[#c8a258]" />
                Cắt bài
              </button>
              <button
                onClick={quickDrawAll}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#c8a258]/20 border border-[#c8a258]/50 px-3 py-2 text-xs font-medium text-[#f7e7c4] hover:bg-[#c8a258]/30 cursor-pointer"
              >
                Rút nhanh phần còn lại
              </button>
            </div>
          </div>

          {showCutControl && (
            <div className="rounded-xl border border-[#2a2e42] bg-[#0c0e17] p-4 flex flex-wrap items-center gap-4">
              <span className="text-xs text-[#cbd5e1]">Vị trí cắt bộ bài ({cutRatio}%):</span>
              <input
                type="range"
                min={15}
                max={85}
                value={cutRatio}
                onChange={(e) => setCutRatio(Number(e.target.value))}
                className="flex-1 min-w-[160px] accent-[#c8a258]"
              />
              <button
                onClick={handleCutDeck}
                className="rounded-lg bg-[#c8a258] px-3 py-1.5 text-xs font-semibold text-[#0b0d15] cursor-pointer"
              >
                Xác nhận cắt
              </button>
            </div>
          )}

          {/* Face-down card grid for tactile picking */}
          <div className="grid grid-cols-4 sm:grid-cols-7 md:grid-cols-7 lg:grid-cols-7 gap-2.5 sm:gap-3">
            {pickableIndices.map((deckIdx) => {
              const isPicked = pickedDeckIndices.includes(deckIdx);
              return (
                <button
                  key={deckIdx}
                  disabled={isPicked || isShuffling}
                  onClick={() => pickCardFromDeck(deckIdx)}
                  className={`group relative aspect-[2/3.4] rounded-xl overflow-hidden border transition-all duration-200 ${
                    isShuffling ? 'animate-shuffle' : ''
                  } ${
                    isPicked
                      ? 'opacity-15 scale-90 border-transparent cursor-default'
                      : 'border-[#c8a258]/40 hover:border-[#f7e7c4] hover:-translate-y-2 hover:shadow-lg hover:shadow-[#c8a258]/20 cursor-pointer'
                  }`}
                >
                  <img
                    src="/tarot/Cover.jpg"
                    alt="Lá bài Tarot úp"
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition flex items-end justify-center pb-2">
                    <span className="text-[10px] font-semibold text-[#f7e7c4] bg-black/70 px-2 py-0.5 rounded-full">
                      Chọn
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Slots preview */}
          {drawnCards.length > 0 && (
            <div className="pt-4 border-t border-[#202434]">
              <p className="text-xs text-[#94a3b8] mb-3">Các lá đã rút:</p>
              <div className="flex flex-wrap gap-3">
                {drawnCards.map((dc, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2.5 rounded-xl border border-[#2a2e42] bg-[#141724] px-3 py-2"
                  >
                    <img
                      src={dc.card.image}
                      alt={dc.card.name}
                      className={`w-8 h-13 object-cover rounded ${dc.isReversed ? 'rotate-180' : ''}`}
                    />
                    <div className="text-xs">
                      <p className="text-[#94a3b8] text-[10px]">{dc.position.title}</p>
                      <p className="font-semibold text-[#f7e7c4]">
                        {dc.card.nameVi} {dc.isReversed ? '(Ngược)' : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* PHASE 3: RESULT & DEEP CANDID READING */}
      {phase === 'result' && synthesis && activeDrawn && (
        <div className="space-y-6">
          {/* Spread Visual Table */}
          <div className="rounded-2xl border border-[#252838] bg-[#0e111b] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#c8a258]">
                  {spread.name} • {CONTEXT_LABELS[context]}
                </span>
                {question.trim() && (
                  <p className="text-sm text-[#e2e8f0] mt-1 italic">“{question.trim()}”</p>
                )}
              </div>
              <button
                onClick={saveCurrentReading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#c8a258]/50 bg-[#c8a258]/15 px-3.5 py-2 text-xs font-medium text-[#f7e7c4] hover:bg-[#c8a258]/25 transition cursor-pointer"
              >
                <BookmarkCheck className="w-3.5 h-3.5" />
                {savedToast ? 'Đã lưu vào lịch sử!' : 'Lưu trải bài này'}
              </button>
            </div>

            {/* Cards Layout */}
            <div
              className={`grid gap-4 justify-items-center ${
                spread.cardCount === 1
                  ? 'grid-cols-1 max-w-[220px] mx-auto'
                  : spread.cardCount === 3
                  ? 'grid-cols-1 sm:grid-cols-3 max-w-3xl mx-auto'
                  : spread.cardCount === 5
                  ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
                  : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5'
              }`}
            >
              {drawnCards.map((dc, idx) => {
                const isSelected = idx === selectedCardIdx;
                return (
                  <button
                    key={`${dc.card.id}-${idx}`}
                    onClick={() => setSelectedCardIdx(idx)}
                    className={`group flex flex-col items-center text-center rounded-2xl p-2.5 border transition cursor-pointer w-full max-w-[190px] ${
                      isSelected
                        ? 'border-[#c8a258] bg-[#c8a258]/10 shadow-lg shadow-[#c8a258]/15'
                        : 'border-[#202434] bg-[#131724]/80 hover:border-[#3c435e]'
                    }`}
                  >
                    <span className="text-[11px] font-semibold text-[#c8a258] mb-2 line-clamp-1">
                      {dc.position.title}
                    </span>
                    <div className="relative w-full aspect-[2/3.35] rounded-xl overflow-hidden border border-[#2d3244] bg-[#090b12]">
                      <img
                        src={dc.card.image}
                        alt={dc.card.name}
                        className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                          dc.isReversed ? 'rotate-180' : ''
                        }`}
                      />
                      {dc.isReversed && (
                        <span className="absolute top-1.5 right-1.5 rounded bg-rose-600/90 px-1.5 py-0.5 text-[10px] font-bold text-white shadow">
                          NGƯỢC
                        </span>
                      )}
                      {dc.position.isCrossing && (
                        <span className="absolute bottom-1.5 left-1.5 rounded bg-amber-600/90 px-1.5 py-0.5 text-[10px] font-bold text-white shadow">
                          CẮT NGANG
                        </span>
                      )}
                    </div>
                    <p className="mt-2.5 text-xs font-semibold text-[#f7e7c4] line-clamp-1">
                      {dc.card.nameVi}
                    </p>
                    <p className="text-[10px] text-[#94a3b8] line-clamp-1">
                      {dc.card.name} • {dc.card.element}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detail + Synthesis 2-column layout */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left: Selected Card Deep Dive */}
            <div className="lg:col-span-5 rounded-2xl border border-[#252838] bg-[#10131e] p-5 sm:p-6 space-y-4">
              <div className="flex items-start gap-4">
                <img
                  src={activeDrawn.card.image}
                  alt={activeDrawn.card.name}
                  className={`w-24 sm:w-28 rounded-xl border border-[#c8a258]/50 shadow-md shrink-0 ${
                    activeDrawn.isReversed ? 'rotate-180' : ''
                  }`}
                />
                <div className="space-y-1.5">
                  <span className="inline-block rounded-full bg-[#c8a258]/15 border border-[#c8a258]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#f7e7c4]">
                    {activeDrawn.position.title}
                  </span>
                  <h3 className="font-serif-display text-2xl font-bold text-[#f7e7c4] leading-tight">
                    {activeDrawn.card.nameVi}
                  </h3>
                  <p className="text-xs text-[#94a3b8]">
                    {activeDrawn.card.name} •{' '}
                    <span className={activeDrawn.isReversed ? 'text-rose-400 font-semibold' : 'text-emerald-400 font-semibold'}>
                      {activeDrawn.isReversed ? 'Lá Ngược (Reversed)' : 'Lá Xuôi (Upright)'}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] text-[#cbd5e1]">
                    <span className="rounded bg-[#1a1e2e] px-2 py-0.5">Nguyên tố: {activeDrawn.card.element}</span>
                    <span className="rounded bg-[#1a1e2e] px-2 py-0.5">{activeDrawn.card.astrology}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(activeDrawn.isReversed
                  ? activeDrawn.card.reversedKeywords
                  : activeDrawn.card.uprightKeywords
                ).map((kw) => (
                  <span
                    key={kw}
                    className="rounded-lg border border-[#2a2e42] bg-[#151826] px-2.5 py-1 text-[11px] text-[#e5c176]"
                  >
                    #{kw}
                  </span>
                ))}
              </div>

              <div className="space-y-3 pt-2 border-t border-[#202434] text-sm leading-relaxed">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#94a3b8] mb-1">
                    Ý nghĩa trong ngữ cảnh {CONTEXT_LABELS[context]}
                  </h4>
                  <p className="text-[#ece7dc]">
                    {activeDrawn.isReversed
                      ? activeDrawn.card.contexts[context].reversed
                      : activeDrawn.card.contexts[context].upright}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#94a3b8] mb-1">
                    Bản chất chuẩn Rider-Waite
                  </h4>
                  <p className="text-[#cbd5e1] text-xs leading-relaxed">
                    {activeDrawn.isReversed
                      ? activeDrawn.card.reversedCore
                      : activeDrawn.card.uprightCore}
                  </p>
                </div>

                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-300 mb-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Sự thật khó nghe (Điểm mù)
                  </div>
                  <p className="text-xs text-rose-100/90 leading-relaxed">
                    {activeDrawn.isReversed
                      ? activeDrawn.card.hardTruthReversed
                      : activeDrawn.card.hardTruthUpright}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300 mb-1">
                    <Target className="w-3.5 h-3.5" />
                    Hành động thực tế
                  </div>
                  <p className="text-xs text-emerald-100/90 leading-relaxed">
                    {activeDrawn.isReversed
                      ? activeDrawn.card.actionReversed
                      : activeDrawn.card.actionUpright}
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Full Rule-Based Candid Synthesis */}
            <div className="lg:col-span-7 rounded-2xl border border-[#c8a258]/35 bg-[#10131e] p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-3 border-b border-[#222638] pb-3">
                <div className="flex items-center gap-2">
                  <Eye className="w-5 h-5 text-[#c8a258]" />
                  <h3 className="font-serif-display text-2xl font-bold text-[#f7e7c4]">
                    Luận Giải Tổng Hợp Thực Tế
                  </h3>
                </div>
                <span className="rounded-full bg-[#1a1e2e] px-3 py-1 text-[11px] font-medium text-[#e5c176]">
                  {tone === 'sharp' ? 'Chế độ: Sắc bén phản biện' : 'Chế độ: Thẳng thắn thực tế'}
                </span>
              </div>

              {/* Decisive Verdict Badge & Direct Answer */}
              <div className="rounded-xl border border-[#c8a258]/40 bg-gradient-to-br from-[#1d1810] via-[#141724] to-[#10131e] p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide ${
                      synthesis.verdictBadge === 'NÊN LÀM / BẬT ĐÈN XANH'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : synthesis.verdictBadge === 'NÊN NHƯNG CÓ ĐIỀU KIỆN'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : synthesis.verdictBadge === 'TẠM DỪNG / CHƯA ĐỦ DỮ KIỆN'
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    }`}
                  >
                    CHỐT: {synthesis.verdictBadge}
                  </span>
                  <span className="font-mono-tech text-xs text-[#94a3b8]">
                    Chỉ số thuận lợi: <strong className="text-[#f7e7c4]">{synthesis.verdictScore > 0 ? `+${synthesis.verdictScore}` : synthesis.verdictScore}/100</strong>
                  </span>
                </div>

                <p className="text-sm font-bold text-[#f7e7c4]">{synthesis.headline}</p>
                <p className="text-sm text-[#ece7dc] leading-relaxed">{synthesis.verdict}</p>

                <div className="pt-2.5 border-t border-[#2a2d3d] space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#c8a258]">
                    Dự báo diễn biến sắp tới (Tương lai gặp gì?)
                  </p>
                  <p className="text-xs text-[#cbd5e1] leading-relaxed">{synthesis.futureForecast}</p>
                  <p className="text-[11px] text-[#e5c176]/90 italic">{synthesis.timingHint}</p>
                </div>
              </div>

              {/* Direct AI Reader Panel */}
              {aiPrompts && (
                <AIReaderPanel
                  key={`${drawnCards.map((d) => d.card.id + (d.isReversed ? 'r' : 'u')).join('-')}-${question}`}
                  aiConfig={aiConfig}
                  onOpenSettings={onOpenAISettings}
                  title="Trợ Lý Luận Trực Tiếp Vào Câu Hỏi (Chạy Offline 0 API hoặc AI thật)"
                  subtitle="Đọc mạch liên kết tất cả lá bài bạn vừa rút để trả lời thẳng câu hỏi + hỗ trợ chat hỏi xoáy thêm ngay bên dưới"
                  systemPrompt={aiPrompts.system}
                  initialUserPrompt={aiPrompts.user}
                  onLocalGenerate={() =>
                    generateLocalTarotReading({
                      question,
                      context,
                      tone,
                      spread,
                      drawnCards,
                      synthesis,
                    })
                  }
                  onLocalFollowUp={(fq) =>
                    answerLocalTarotFollowUp({
                      followUpQuestion: fq,
                      context,
                      drawnCards,
                      synthesis,
                    })
                  }
                />
              )}

              {/* Rule Breakdown: Major Ratio, Elements, Reversed */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#232738] bg-[#141724] p-3.5 space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#c8a258]">
                    Tỷ lệ Ẩn Chính / Ẩn Phụ
                  </span>
                  <p className="text-xs text-[#cbd5e1] leading-relaxed">{synthesis.majorRatioNote}</p>
                </div>
                <div className="rounded-xl border border-[#232738] bg-[#141724] p-3.5 space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#c8a258]">
                    Phân tích lá ngược
                  </span>
                  <p className="text-xs text-[#cbd5e1] leading-relaxed">{synthesis.reversedAnalysis}</p>
                </div>
              </div>

              {/* Element Distribution */}
              <div className="rounded-xl border border-[#232738] bg-[#141724] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#c8a258] flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5" /> Cân bằng 4 Nguyên Tố (Lửa / Nước / Khí / Đất)
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center">
                  {(['Lửa', 'Nước', 'Khí', 'Đất'] as const).map((el) => (
                    <div key={el} className="rounded-lg bg-[#0d1019] p-2 border border-[#1f2333]">
                      <div className="text-xs text-[#94a3b8]">{el}</div>
                      <div className="text-base font-bold font-mono-tech text-[#f7e7c4]">
                        {synthesis.elementCounts[el]}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-[#cbd5e1] leading-relaxed">{synthesis.elementalAnalysis}</p>
              </div>

              {/* Golden Dawn Elemental Dignities */}
              {synthesis.dignities.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#c8a258]">
                    Tương tác Nguyên Tố giữa các lá liền kề (Elemental Dignities)
                  </h4>
                  <div className="space-y-2">
                    {synthesis.dignities.map((d, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-[#232738] bg-[#131623] p-3 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-[#ece7dc]">{d.pair}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              d.relation.includes('Tương trợ')
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : d.relation.includes('Xung khắc')
                                ? 'bg-rose-500/15 text-rose-300'
                                : 'bg-slate-500/20 text-slate-300'
                            }`}
                          >
                            {d.relation}
                          </span>
                        </div>
                        <p className="text-[#94a3b8] leading-relaxed">{d.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Patterns */}
              {synthesis.patternNotes.length > 0 && (
                <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3.5 space-y-1.5">
                  <span className="text-xs font-semibold text-amber-300">Quy luật lặp đặc biệt trong trải bài</span>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-amber-100/90">
                    {synthesis.patternNotes.map((note, i) => (
                      <li key={i}>{note}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Action Plan Checklist */}
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4 space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Kế hoạch hành động cụ thể (Làm ngay, đừng chờ)
                </h4>
                <ul className="space-y-1.5 text-xs text-emerald-100/90 leading-relaxed">
                  {synthesis.actionPlan.map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-emerald-400 font-mono-tech mt-0.5">{i + 1}.</span>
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
