export type SuitedId =
  | '1c' | '2c' | '3c' | '4c' | '5c' | '6c' | '7c' | '8c' | '9c'
  | '1b' | '2b' | '3b' | '4b' | '5b' | '6b' | '7b' | '8b' | '9b'
  | '1m' | '2m' | '3m' | '4m' | '5m' | '6m' | '7m' | '8m' | '9m';

export type WindId = 'we' | 'ws' | 'ww' | 'wn';
export type DragonId = 'dr' | 'dg' | 'dw';
export type BonusId = 'f1' | 'f2' | 'f3' | 'f4' | 's1' | 's2' | 's3' | 's4';

export type TileId = SuitedId | WindId | DragonId | BonusId;

export type Suit = 'circles' | 'bamboo' | 'characters' | 'wind' | 'dragon' | 'bonus';

export interface TileMeta {
  id: TileId;
  suit: Suit;
  value: number;
  glyph: string;
  name: string;
  isBonus: boolean;
  isTerminal: boolean;
  isHonor: boolean;
}

const buildSuited = (suit: Suit, suffix: string, glyphBase: number): TileMeta[] =>
  Array.from({ length: 9 }, (_, i) => ({
    id: `${i + 1}${suffix}` as TileId,
    suit,
    value: i + 1,
    glyph: String.fromCodePoint(glyphBase + i),
    name: `${i + 1} ${suit.charAt(0).toUpperCase() + suit.slice(1)}`,
    isBonus: false,
    isTerminal: i === 0 || i === 8,
    isHonor: false,
  }));

const CIRCLES = buildSuited('circles', 'c', 0x1f019);
const BAMBOO = buildSuited('bamboo', 'b', 0x1f010);
const CHARACTERS = buildSuited('characters', 'm', 0x1f007);

const WINDS: TileMeta[] = [
  { id: 'we', suit: 'wind', value: 1, glyph: '🀀', name: 'East Wind', isBonus: false, isTerminal: false, isHonor: true },
  { id: 'ws', suit: 'wind', value: 2, glyph: '🀁', name: 'South Wind', isBonus: false, isTerminal: false, isHonor: true },
  { id: 'ww', suit: 'wind', value: 3, glyph: '🀂', name: 'West Wind', isBonus: false, isTerminal: false, isHonor: true },
  { id: 'wn', suit: 'wind', value: 4, glyph: '🀃', name: 'North Wind', isBonus: false, isTerminal: false, isHonor: true },
];

const DRAGONS: TileMeta[] = [
  { id: 'dw', suit: 'dragon', value: 1, glyph: '🀄', name: 'White Dragon', isBonus: false, isTerminal: false, isHonor: true },
  { id: 'dg', suit: 'dragon', value: 2, glyph: '🀅', name: 'Green Dragon', isBonus: false, isTerminal: false, isHonor: true },
  { id: 'dr', suit: 'dragon', value: 3, glyph: '🀆', name: 'Red Dragon', isBonus: false, isTerminal: false, isHonor: true },
];

const BONUS: TileMeta[] = [
  { id: 'f1', suit: 'bonus', value: 1, glyph: '🀢', name: 'Spring', isBonus: true, isTerminal: false, isHonor: false },
  { id: 'f2', suit: 'bonus', value: 2, glyph: '🀣', name: 'Summer', isBonus: true, isTerminal: false, isHonor: false },
  { id: 'f3', suit: 'bonus', value: 3, glyph: '🀤', name: 'Autumn', isBonus: true, isTerminal: false, isHonor: false },
  { id: 'f4', suit: 'bonus', value: 4, glyph: '🀥', name: 'Winter', isBonus: true, isTerminal: false, isHonor: false },
  { id: 's1', suit: 'bonus', value: 5, glyph: '🀦', name: 'Plum', isBonus: true, isTerminal: false, isHonor: false },
  { id: 's2', suit: 'bonus', value: 6, glyph: '🀧', name: 'Orchid', isBonus: true, isTerminal: false, isHonor: false },
  { id: 's3', suit: 'bonus', value: 7, glyph: '🀨', name: 'Chrysanthemum', isBonus: true, isTerminal: false, isHonor: false },
  { id: 's4', suit: 'bonus', value: 8, glyph: '🀩', name: 'Bamboo Flower', isBonus: true, isTerminal: false, isHonor: false },
];

export const ALL_TILE_META: TileMeta[] = [
  ...CIRCLES, ...BAMBOO, ...CHARACTERS, ...WINDS, ...DRAGONS, ...BONUS,
];

export const TILE_META_MAP: Record<TileId, TileMeta> = Object.fromEntries(
  ALL_TILE_META.map(t => [t.id, t])
) as Record<TileId, TileMeta>;

export const BASE_TILE_IDS: TileId[] = ALL_TILE_META.filter(t => !t.isBonus).map(t => t.id);
export const BONUS_TILE_IDS: TileId[] = BONUS.map(t => t.id);

export const SUIT_COLORS: Record<Suit, string> = {
  circles: 'var(--suit-circles)',
  bamboo: 'var(--suit-bamboo)',
  characters: 'var(--suit-characters)',
  wind: 'var(--suit-winds)',
  dragon: 'var(--suit-dragons)',
  bonus: 'var(--suit-bonus)',
};
