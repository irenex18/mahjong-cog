import seedrandom from 'seedrandom';
import { BASE_TILE_IDS, BONUS_TILE_IDS, TILE_META_MAP } from '@/constants/tiles';
import type { Tile } from './types';

let keyCounter = 0;
const nextKey = () => `t${++keyCounter}`;

function makeTile(id: (typeof BASE_TILE_IDS)[number] | (typeof BONUS_TILE_IDS)[number]): Tile {
  const meta = TILE_META_MAP[id];
  return {
    id: meta.id,
    suit: meta.suit,
    value: meta.value,
    isBonus: meta.isBonus,
    isTerminal: meta.isTerminal,
    isHonor: meta.isHonor,
    key: nextKey(),
  };
}

export function buildDeck(): Tile[] {
  const deck: Tile[] = [];
  for (const id of BASE_TILE_IDS) {
    for (let i = 0; i < 4; i++) deck.push(makeTile(id));
  }
  for (const id of BONUS_TILE_IDS) {
    deck.push(makeTile(id));
  }
  return deck;
}

export function shuffleDeck(deck: Tile[], seed?: string): Tile[] {
  const rng = seedrandom(seed ?? String(Date.now()));
  const arr = [...deck];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}
