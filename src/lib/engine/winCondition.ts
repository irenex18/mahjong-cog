import { isSuitedTile, isTerminalOrHonor, groupById } from '@/lib/tiles/tileUtils';
import type { Hand, Meld, Tile } from '@/lib/tiles/types';

export interface HandDecomposition {
  melds: Meld[];
  pair: Tile[];
  isSpecial: boolean;
  specialForm?: 'sevenPairs' | 'thirteenOrphans' | 'knittedStraight';
}

/** Standard 4-meld + 1-pair decomposition via DFS.
 *  hasPair tracks whether we've extracted the pair yet so it's only used once. */
function decompose(
  tiles: Tile[],
  meldsFound: Meld[],
  existingMelds: Meld[],
  hasPair: boolean,
  pairTiles: Tile[],
): HandDecomposition[] {
  const totalMeldsNeeded = 4 - existingMelds.length;

  // Base case: all melds found and pair extracted
  if (meldsFound.length === totalMeldsNeeded && hasPair && tiles.length === 0) {
    return [{
      melds: [...existingMelds, ...meldsFound],
      pair: pairTiles,
      isSpecial: false,
    }];
  }

  if (tiles.length === 0 || meldsFound.length > totalMeldsNeeded) return [];

  const sorted = [...tiles].sort((a, b) => {
    const suitOrder = { circles: 0, bamboo: 1, characters: 2, wind: 3, dragon: 4, bonus: 5 };
    return suitOrder[a.suit] - suitOrder[b.suit] || a.value - b.value;
  });

  const results: HandDecomposition[] = [];
  const first = sorted[0]!;
  const rest = sorted.slice(1);

  // Try extracting first as part of a pair (only once per hand)
  if (!hasPair && rest.length > 0 && rest[0]!.id === first.id) {
    const remaining = rest.slice(1);
    results.push(...decompose(remaining, meldsFound, existingMelds, true, [first, rest[0]!]));
  }

  // Try pong (triplet)
  if (rest.length >= 2 && rest[0]?.id === first.id && rest[1]?.id === first.id) {
    const remaining = rest.slice(2);
    const meld: Meld = { type: 'pong', tiles: [first, rest[0]!, rest[1]!], isConcealed: true };
    results.push(...decompose(remaining, [...meldsFound, meld], existingMelds, hasPair, pairTiles));
  }

  // Try chow (sequence)
  if (isSuitedTile(first)) {
    const v = first.value;
    const idx1 = rest.findIndex(t => t.suit === first.suit && t.value === v + 1);
    if (idx1 !== -1) {
      const mid = rest[idx1]!;
      const restAfterMid = [...rest.slice(0, idx1), ...rest.slice(idx1 + 1)];
      const idx2 = restAfterMid.findIndex(t => t.suit === first.suit && t.value === v + 2);
      if (idx2 !== -1) {
        const high = restAfterMid[idx2]!;
        const remaining = [...restAfterMid.slice(0, idx2), ...restAfterMid.slice(idx2 + 1)];
        const meld: Meld = { type: 'chow', tiles: [first, mid, high], isConcealed: true };
        results.push(...decompose(remaining, [...meldsFound, meld], existingMelds, hasPair, pairTiles));
      }
    }
  }

  return results;
}

/** Check for Seven Pairs (7 distinct pairs) */
function checkSevenPairs(tiles: Tile[]): HandDecomposition | null {
  if (tiles.length !== 14) return null;
  const groups = groupById(tiles);
  const pairIds: string[] = [];
  for (const [id, group] of groups) {
    if (group.length === 2) pairIds.push(id);
    else if (group.length === 4) {
      // COG: four of a kind counts as two pairs
      pairIds.push(id, id);
    } else return null;
  }
  if (pairIds.length !== 7) return null;
  return {
    melds: [],
    pair: [],
    isSpecial: true,
    specialForm: 'sevenPairs',
  };
}

const THIRTEEN_ORPHAN_IDS = new Set([
  '1c', '9c', '1b', '9b', '1m', '9m',
  'we', 'ws', 'ww', 'wn', 'dw', 'dg', 'dr',
]);

/** Check for Thirteen Orphans (one of each terminal/honor + any duplicate) */
function checkThirteenOrphans(tiles: Tile[]): HandDecomposition | null {
  if (tiles.length !== 14) return null;
  const ids = tiles.map(t => t.id);
  const unique = new Set<string>(ids);
  if (unique.size !== 13) return null;
  for (const id of THIRTEEN_ORPHAN_IDS) {
    if (!unique.has(id)) return null;
  }
  return {
    melds: [],
    pair: [],
    isSpecial: true,
    specialForm: 'thirteenOrphans',
  };
}

/** Check for Knitted Straight (COG): 1-4-7 + 2-5-8 + 3-6-9 across three suits + pair */
function checkKnittedStraight(tiles: Tile[]): HandDecomposition | null {
  if (tiles.length !== 14) return null;

  const suits = ['circles', 'bamboo', 'characters'] as const;
  // All 6 permutations of suits for the 3 knittes
  const perms: [typeof suits[number], typeof suits[number], typeof suits[number]][] = [
    ['circles', 'bamboo', 'characters'],
    ['circles', 'characters', 'bamboo'],
    ['bamboo', 'circles', 'characters'],
    ['bamboo', 'characters', 'circles'],
    ['characters', 'circles', 'bamboo'],
    ['characters', 'bamboo', 'circles'],
  ];

  for (const [s1, s2, s3] of perms) {
    const needed: { suit: string; value: number }[] = [
      { suit: s1, value: 1 }, { suit: s1, value: 4 }, { suit: s1, value: 7 },
      { suit: s2, value: 2 }, { suit: s2, value: 5 }, { suit: s2, value: 8 },
      { suit: s3, value: 3 }, { suit: s3, value: 6 }, { suit: s3, value: 9 },
    ];

    const remaining = [...tiles];
    let ok = true;
    for (const req of needed) {
      const idx = remaining.findIndex(t => t.suit === req.suit && t.value === req.value);
      if (idx === -1) { ok = false; break; }
      remaining.splice(idx, 1);
    }
    if (!ok) continue;

    // Remaining 5 tiles should form a pair + a knitted triple, or check for pair only
    if (remaining.length === 5) {
      // Could be pair + a group of 3 (honor pong etc.)
      // For simplicity: check if remaining has a pair
      const remGroups = groupById(remaining);
      for (const [, group] of remGroups) {
        if (group.length >= 2) {
          return {
            melds: [],
            pair: [],
            isSpecial: true,
            specialForm: 'knittedStraight',
          };
        }
      }
    } else if (remaining.length === 2 && remaining[0]!.id === remaining[1]!.id) {
      return {
        melds: [],
        pair: [],
        isSpecial: true,
        specialForm: 'knittedStraight',
      };
    }
  }
  return null;
}

/** Full hand — concealed tiles + drawn tile + already-declared melds */
function getAllConcealedTiles(hand: Hand): Tile[] {
  const tiles = [...hand.concealed];
  if (hand.drawnTile) tiles.push(hand.drawnTile);
  return tiles;
}

/** Return all valid decompositions of the hand (for scoring — take highest-scoring) */
export function decomposeHand(hand: Hand): HandDecomposition[] {
  const concealedTiles = getAllConcealedTiles(hand);
  const totalTiles = concealedTiles.length + hand.melds.reduce((n, m) => n + m.tiles.length, 0);

  if (totalTiles !== 14) return [];

  // Check special forms first (fast path)
  if (hand.melds.length === 0) {
    const sp = checkSevenPairs(concealedTiles)
      || checkThirteenOrphans(concealedTiles)
      || checkKnittedStraight(concealedTiles);
    if (sp) return [sp];
  }

  return decompose(concealedTiles, [], hand.melds, false, []);
}

export function isWinningHand(hand: Hand): boolean {
  return decomposeHand(hand).length > 0;
}

/** Check if adding `tile` to hand produces a winning configuration */
export function canWinWithTile(tile: Tile, hand: Hand): boolean {
  const testHand: Hand = {
    ...hand,
    drawnTile: tile,
  };
  return isWinningHand(testHand);
}
