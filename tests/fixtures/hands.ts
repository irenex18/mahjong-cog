import { buildDeck } from '@/lib/tiles/deck';
import type { Tile } from '@/lib/tiles/types';

const deck = buildDeck();
const byId = (id: string): Tile => {
  const t = deck.find(t => t.id === id);
  if (!t) throw new Error(`Tile ${id} not found`);
  return t;
};

/** Get N tiles with a given id (uses different instances) */
export function getTiles(id: string, count: number = 1): Tile[] {
  const matches = deck.filter(t => t.id === id).slice(0, count);
  if (matches.length < count) throw new Error(`Not enough ${id} tiles`);
  return matches;
}

export function getTile(id: string): Tile {
  return byId(id);
}

/** A standard all-chow winning hand: 1-2-3c, 4-5-6c, 7-8-9c, 1-2-3b + pair 1m-1m */
export const STANDARD_WIN_HAND: Tile[] = [
  ...getTiles('1c', 1), ...getTiles('2c', 1), ...getTiles('3c', 1),
  ...getTiles('4c', 1), ...getTiles('5c', 1), ...getTiles('6c', 1),
  ...getTiles('7c', 1), ...getTiles('8c', 1), ...getTiles('9c', 1),
  ...getTiles('1b', 1), ...getTiles('2b', 1), ...getTiles('3b', 1),
  ...getTiles('1m', 2),
];

/** Seven pairs hand (7 different pairs) */
export const SEVEN_PAIRS_HAND: Tile[] = [
  ...getTiles('1c', 2), ...getTiles('3c', 2), ...getTiles('5c', 2),
  ...getTiles('7c', 2), ...getTiles('9c', 2), ...getTiles('1b', 2),
  ...getTiles('3b', 2),
];

/** Thirteen orphans: 1c 9c 1b 9b 1m 9m we ws ww wn dw dg dr + extra terminal */
export const THIRTEEN_ORPHANS_HAND: Tile[] = [
  getTile('1c'), getTile('9c'),
  getTile('1b'), getTile('9b'),
  getTile('1m'), getTile('9m'),
  getTile('we'), getTile('ws'), getTile('ww'), getTile('wn'),
  getTile('dw'), getTile('dg'), getTile('dr'),
  getTile('1c'), // pair
].slice(0, 14);

/** One away from winning (tenpai): waiting on 4b to complete 2-3-4b chow */
export const TENPAI_HAND: Tile[] = [
  ...getTiles('1c', 1), ...getTiles('2c', 1), ...getTiles('3c', 1),
  ...getTiles('4c', 1), ...getTiles('5c', 1), ...getTiles('6c', 1),
  ...getTiles('7c', 1), ...getTiles('8c', 1), ...getTiles('9c', 1),
  ...getTiles('2b', 1), ...getTiles('3b', 1), // needs 1b or 4b
  ...getTiles('1m', 2),
];
