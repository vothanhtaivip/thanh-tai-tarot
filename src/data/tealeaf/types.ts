export type TeaPolarity = 'positive' | 'caution' | 'neutral';
export type TeaCategory =
  | 'Tài lộc'
  | 'Tình cảm'
  | 'Cảnh báo'
  | 'Cơ hội'
  | 'Con người'
  | 'Chuyển biến'
  | 'Nội tâm';

export type AstralHouseId = 'love' | 'wealth' | 'career' | 'marriage' | 'happiness' | 'success';

export interface AstralHouseCard {
  id: AstralHouseId;
  nameEn: string;
  nameVi: string;
  symbol: string;
  tagline: string;
  focus: string;
  accent: string;
}

export interface MonthCard {
  month: number; // 1..12
  nameEn: string;
  nameVi: string;
  shortVi: string;
  seasonNote: string;
}

export interface TeaSymbolCard {
  id: string;
  nameEn: string;
  nameVi: string;
  motif: string; // icon/glyph key for vintage medallion illustration
  polarity: TeaPolarity;
  category: TeaCategory;
  shortOracle: string; // classic 1-line tea leaf fortune message printed on the round card
  realisticMeaning: string; // candid real-world interpretation
  hardTruth: string; // blunt warning / blind spot
  action: string; // concrete next step
}

export type TeaSpreadId = 'astral-pyramid' | 'coming-week' | 'coming-year' | 'quick-three';

export interface DrawnTeaCard {
  card: TeaSymbolCard;
  slotLabel: string;
  tier?: number; // 1, 2, 3 for Pyramid; 1..12 for Coming Year; 1..7 for Week
  subIndex?: number; // week 1..4 inside a month
}

export interface ProximityPair {
  pairLabel: string;
  interactionType: 'Cộng hưởng mạnh' | 'Cảnh báo đi kèm cơ hội' | 'Áp lực chồng áp lực' | 'Chuyển hóa';
  explanation: string;
}

export interface TeaReadingSynthesis {
  verdictBadge: 'CÁT LỢI / THUẬN ĐÀ' | 'CƠ HỘI KÈM ĐIỀU KIỆN' | 'CẦN THẬN TRỌNG / CHỜ NHỊP' | 'CẢNH BÁO RỦI RO CAO';
  score: number; // -100..+100
  positiveCount: number;
  cautionCount: number;
  neutralCount: number;
  yinYangNote: string;
  directVerdict: string;
  timelineSummary: string;
  proximityPairs: ProximityPair[];
  hardTruths: string[];
  actionSteps: string[];
}

export interface SavedTeaReading {
  id: string;
  timestamp: string;
  spreadId: TeaSpreadId;
  spreadName: string;
  astralHouseId?: AstralHouseId;
  question: string;
  cardIds: string[];
}
