export type TarotArcana = 'major' | 'minor';
export type TarotSuit = 'major' | 'wands' | 'cups' | 'swords' | 'pentacles';
export type TarotElement = 'Lửa' | 'Nước' | 'Khí' | 'Đất';
export type TarotContext = 'general' | 'love' | 'career' | 'finance' | 'decision';
export type ToneMode = 'realistic' | 'sharp';

export interface TarotCard {
  id: string;
  number: number; // 0-21 for Major, 1-14 for Minor (11=Page, 12=Knight, 13=Queen, 14=King)
  roman?: string;
  name: string;
  nameVi: string;
  arcana: TarotArcana;
  suit: TarotSuit;
  element: TarotElement;
  astrology: string;
  image: string;
  uprightKeywords: string[];
  reversedKeywords: string[];
  uprightCore: string;
  reversedCore: string;
  hardTruthUpright: string;
  hardTruthReversed: string;
  actionUpright: string;
  actionReversed: string;
  contexts: Record<TarotContext, { upright: string; reversed: string }>;
}

export interface SpreadPosition {
  index: number;
  title: string;
  subtitle: string;
  role: string;
  gridArea?: string;
  isCrossing?: boolean;
}

export interface SpreadDefinition {
  id: string;
  name: string;
  nameEn: string;
  cardCount: number;
  difficulty: 'Cơ bản' | 'Trung cấp' | 'Chuyên sâu';
  description: string;
  bestFor: string;
  positions: SpreadPosition[];
}

export interface DrawnCard {
  card: TarotCard;
  position: SpreadPosition;
  isReversed: boolean;
  isRevealed: boolean;
}

export interface ElementalDignityNote {
  pair: string;
  relation: 'Tương trợ (Mạnh lên)' | 'Xung khắc (Triệt tiêu)' | 'Trung tính';
  explanation: string;
}

export type VerdictBadge =
  | 'NÊN LÀM / BẬT ĐÈN XANH'
  | 'NÊN NHƯNG CÓ ĐIỀU KIỆN'
  | 'TẠM DỪNG / CHƯA ĐỦ DỮ KIỆN'
  | 'KHÔNG NÊN / CẢNH BÁO RỦI RO';

export interface ReadingSynthesis {
  verdictBadge: VerdictBadge;
  verdictScore: number; // -100..+100
  directAnswer: string;
  futureForecast: string;
  timingHint: string;
  headline: string;
  verdict: string;
  majorRatioNote: string;
  elementalAnalysis: string;
  reversedAnalysis: string;
  patternNotes: string[];
  dignities: ElementalDignityNote[];
  blindSpots: string[];
  actionPlan: string[];
  elementCounts: Record<TarotElement, number>;
  majorCount: number;
  reversedCount: number;
}

export interface SavedTarotReading {
  id: string;
  timestamp: string;
  question: string;
  context: TarotContext;
  tone: ToneMode;
  spreadId: string;
  spreadName: string;
  cards: Array<{
    cardId: string;
    positionIndex: number;
    isReversed: boolean;
  }>;
}
