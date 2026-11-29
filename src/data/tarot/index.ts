import { MAJOR_ARCANA } from './majorArcana';
import { MINOR_ARCANA } from './minorArcana';
import type { TarotCard } from './types';

export * from './types';
export * from './spreads';

export const FULL_TAROT_DECK: TarotCard[] = [...MAJOR_ARCANA, ...MINOR_ARCANA];

export const TAROT_BY_ID: Record<string, TarotCard> = Object.fromEntries(
  FULL_TAROT_DECK.map((c) => [c.id, c])
);
