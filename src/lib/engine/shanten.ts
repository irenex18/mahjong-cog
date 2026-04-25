import { isSuitedTile, isTerminalOrHonor, groupById } from '@/lib/tiles/tileUtils';
import type { Hand, Tile } from '@/lib/tiles/types';
import { buildDeck } from '@/lib/tiles/deck';
import { BASE_TILE_IDS } from '@/constants/tiles';

// Memoization cache keyed on sorted tile-id string
const memo = new Map<string, number>();

function cacheKey(tiles: Tile[]): string {
  return [...tiles].map(t => t.id).sort().join(',');
}

/** Regular shanten: 4 melds + 1 pair.
 *  Uses recursive counting of complete melds and partial blocks. */
function regularShantenFromTiles(tiles: Tile[]): number {
  // Best possible result starts at 8 (max shanten for empty hand toward 4+1)
  let best = 8;

  function dfs(
    remaining: Tile[],
    melds: number,
    partials: number,
    hasPair: boolean,
  ): void {
    // Formula: 8 - 2*melds - cappedPartials - hasPair
    // Partials cap: can't count more partial slots than remaining meld slots (4 - melds)
    // Pair is a separate slot and doesn't eat into the partial cap
    const cappedPartials = Math.min(partials, 4 - melds);
    const shanten = 8 - 2 * melds - cappedPartials - (hasPair ? 1 : 0);
    if (shanten < best) best = shanten;
    if (shanten === -1) return; // Already winning

    if (remaining.length === 0) return;

    const sorted = [...remaining].sort((a, b) => {
      const s = { circles: 0, bamboo: 1, characters: 2, wind: 3, dragon: 4, bonus: 5 };
      return s[a.suit] - s[b.suit] || a.value - b.value;
    });

    const first = sorted[0]!;
    const rest = sorted.slice(1);

    // Try pair (only once)
    if (!hasPair && rest.length > 0 && rest[0]!.id === first.id) {
      dfs(rest.slice(1), melds, partials, true);
    }

    // Try pong
    if (rest.length >= 2 && rest[0]?.id === first.id && rest[1]?.id === first.id) {
      dfs(rest.slice(2), melds + 1, partials, hasPair);
    }

    // Try chow
    if (isSuitedTile(first)) {
      const v = first.value;
      const idx1 = rest.findIndex(t => t.suit === first.suit && t.value === v + 1);
      if (idx1 !== -1) {
        const afterMid = [...rest.slice(0, idx1), ...rest.slice(idx1 + 1)];
        const idx2 = afterMid.findIndex(t => t.suit === first.suit && t.value === v + 2);
        if (idx2 !== -1) {
          dfs([...afterMid.slice(0, idx2), ...afterMid.slice(idx2 + 1)], melds + 1, partials, hasPair);
        }
        // Partial chow: first + mid (sequence gap)
        dfs(afterMid, melds, partials + 1, hasPair);
      }
      // Partial chow: first + v+2 (kanchan wait)
      const idxKanchan = rest.findIndex(t => t.suit === first.suit && t.value === v + 2);
      if (idxKanchan !== -1) {
        dfs([...rest.slice(0, idxKanchan), ...rest.slice(idxKanchan + 1)], melds, partials + 1, hasPair);
      }
    }

    // Partial pair (two of same kind, not yet a pong)
    if (!hasPair && rest.length > 0 && rest[0]!.id === first.id && !(rest[1]?.id === first.id)) {
      // Already handled by the pair branch above
    }

    // Discard first tile (skip it — it contributes nothing useful)
    dfs(rest, melds, partials, hasPair);
  }

  dfs(tiles, 0, 0, false);
  return best;
}

/** Seven Pairs shanten: need 7 different pairs */
function sevenPairsShanten(tiles: Tile[]): number {
  if (tiles.length !== 14) return 99;
  const groups = groupById(tiles);
  let pairs = 0;
  let singles = 0;
  for (const [, group] of groups) {
    if (group.length >= 2) pairs++;
    else singles++;
  }
  // shanten = 6 - pairs. -1 = winning (7 pairs found).
  return 6 - pairs;
}

const THIRTEEN_ORPHAN_IDS = new Set([
  '1c', '9c', '1b', '9b', '1m', '9m',
  'we', 'ws', 'ww', 'wn', 'dw', 'dg', 'dr',
]);

/** Thirteen Orphans shanten */
function thirteenOrphansShanten(tiles: Tile[]): number {
  if (tiles.length !== 14) return 99;
  const ids = tiles.map(t => t.id);
  let uniqueOrphans = 0;
  let hasPair = false;
  for (const oid of THIRTEEN_ORPHAN_IDS) {
    const count = ids.filter(id => id === oid).length;
    if (count >= 1) uniqueOrphans++;
    if (count >= 2) hasPair = true;
  }
  return 13 - uniqueOrphans - (hasPair ? 1 : 0);
}

/** Knitted Straight shanten: 1-4-7/2-5-8/3-6-9 across three suits + pair + honor pong/pong */
function knittedStraightShanten(tiles: Tile[]): number {
  if (tiles.length !== 14) return 99;

  const suits = ['circles', 'bamboo', 'characters'] as const;
  const suitPerms: [string, string, string][] = [
    ['circles', 'bamboo', 'characters'],
    ['circles', 'characters', 'bamboo'],
    ['bamboo', 'circles', 'characters'],
    ['bamboo', 'characters', 'circles'],
    ['characters', 'circles', 'bamboo'],
    ['characters', 'bamboo', 'circles'],
  ];

  let best = 99;

  for (const [s1, s2, s3] of suitPerms) {
    const needed = [
      { suit: s1, value: 1 }, { suit: s1, value: 4 }, { suit: s1, value: 7 },
      { suit: s2, value: 2 }, { suit: s2, value: 5 }, { suit: s2, value: 8 },
      { suit: s3, value: 3 }, { suit: s3, value: 6 }, { suit: s3, value: 9 },
    ];

    let found = 0;
    const remaining = [...tiles];
    for (const req of needed) {
      const idx = remaining.findIndex(t => t.suit === req.suit && t.value === req.value);
      if (idx !== -1) {
        found++;
        remaining.splice(idx, 1);
      }
    }
    // Need all 9 knitted tiles. Remaining 5 tiles can be ignored for shanten calc.
    // shanten = (9 - found) - 1 = 8 - found (winning = -1 only if also have a pair+melds in rest)
    // Simplified: 8 - found
    const shanten = 8 - found;
    if (shanten < best) best = shanten;
  }

  return best;
}

/** Combined shanten: minimum across all forms. -1 = winning hand. */
export function shantenNumber(tiles: Tile[]): number {
  const key = cacheKey(tiles);
  const cached = memo.get(key);
  if (cached !== undefined) return cached;

  const regular = regularShantenFromTiles(tiles);
  const sp = tiles.length === 14 ? sevenPairsShanten(tiles) : 99;
  const to = tiles.length === 14 ? thirteenOrphansShanten(tiles) : 99;
  const ks = tiles.length === 14 ? knittedStraightShanten(tiles) : 99;

  const result = Math.min(regular, sp, to, ks);
  memo.set(key, result);
  return result;
}

/** Shanten for a hand (includes declared meld tiles in the count) */
export function shantenForHand(hand: Hand): number {
  const concealedTiles = [...hand.concealed];
  if (hand.drawnTile) concealedTiles.push(hand.drawnTile);
  // For shanten, treat declared melds as already complete
  const meldCount = hand.melds.length;
  const tiles = concealedTiles;

  if (tiles.length + meldCount * 3 === 14 || tiles.length + meldCount * 3 === 13) {
    // Calculate shanten treating melds as complete
    const regularWithMelds = regularShantenWithMelds(tiles, meldCount);
    const sp = tiles.length === 14 - meldCount * 3 + meldCount === 0 ? sevenPairsShanten([...tiles]) : 99;
    return Math.min(regularWithMelds, sp === 99 ? 99 : sp);
  }

  return shantenNumber(tiles);
}

function regularShantenWithMelds(concealedTiles: Tile[], existingMelds: number): number {
  let best = 8 - existingMelds * 2;

  function dfs(remaining: Tile[], melds: number, partials: number, hasPair: boolean): void {
    const totalMelds = melds + existingMelds;
    const cappedPartials = Math.min(partials, 4 - totalMelds);
    const shanten = 8 - 2 * totalMelds - cappedPartials - (hasPair ? 1 : 0);
    if (shanten < best) best = shanten;
    if (shanten === -1 || remaining.length === 0) return;

    const sorted = [...remaining].sort((a, b) => {
      const s = { circles: 0, bamboo: 1, characters: 2, wind: 3, dragon: 4, bonus: 5 };
      return s[a.suit] - s[b.suit] || a.value - b.value;
    });

    const first = sorted[0]!;
    const rest = sorted.slice(1);

    if (!hasPair && rest.length > 0 && rest[0]!.id === first.id) {
      dfs(rest.slice(1), melds, partials, true);
    }
    if (rest.length >= 2 && rest[0]?.id === first.id && rest[1]?.id === first.id) {
      dfs(rest.slice(2), melds + 1, partials, hasPair);
    }
    if (isSuitedTile(first)) {
      const v = first.value;
      const idx1 = rest.findIndex(t => t.suit === first.suit && t.value === v + 1);
      if (idx1 !== -1) {
        const afterMid = [...rest.slice(0, idx1), ...rest.slice(idx1 + 1)];
        const idx2 = afterMid.findIndex(t => t.suit === first.suit && t.value === v + 2);
        if (idx2 !== -1) {
          dfs([...afterMid.slice(0, idx2), ...afterMid.slice(idx2 + 1)], melds + 1, partials, hasPair);
        }
        dfs(afterMid, melds, partials + 1, hasPair);
      }
      const idxK = rest.findIndex(t => t.suit === first.suit && t.value === v + 2);
      if (idxK !== -1) {
        dfs([...rest.slice(0, idxK), ...rest.slice(idxK + 1)], melds, partials + 1, hasPair);
      }
    }
    dfs(rest, melds, partials, hasPair);
  }

  dfs(concealedTiles, 0, 0, false);
  return best;
}

/** Get all tiles that would improve shanten (tenpai waits → winning tiles) */
export function getWaitingTiles(hand: Hand): Tile[] {
  const concealedTiles = [...hand.concealed];
  if (hand.drawnTile) concealedTiles.push(hand.drawnTile);
  const currentShanten = shantenForHand(hand);
  if (currentShanten !== 0) return []; // Only works for tenpai hands

  const templateDeck = buildDeck();
  const waiting: Tile[] = [];
  const seen = new Set<string>();

  for (const id of BASE_TILE_IDS) {
    if (seen.has(id)) continue;
    seen.add(id);
    const candidateTile = templateDeck.find(t => t.id === id);
    if (!candidateTile) continue;

    const testHand: Hand = {
      ...hand,
      concealed: [...concealedTiles, candidateTile],
      drawnTile: candidateTile,
    };
    // Check shanten would go to -1
    const newShanten = shantenForHand(testHand);
    if (newShanten < currentShanten) {
      waiting.push(candidateTile);
    }
  }

  return waiting;
}
