import { groupById, isSuitedTile, isTerminalOrHonor, isHonorTile, isTerminalTile, isSimpleTile } from '@/lib/tiles/tileUtils';
import type { Hand, Meld, SeatPosition, Tile } from '@/lib/tiles/types';
import type { HandDecomposition } from '../winCondition';
import type { PatternId } from '@/constants/scoring';

export interface WinContext {
  winTile: Tile;
  isSelfDraw: boolean;
  isLastTileOfWall: boolean;
  isKongWin: boolean;
  isRobbingKong: boolean;
  isLastTileInGame: boolean;
  roundWind: SeatPosition;
  seatWind: SeatPosition;
  discardedBy?: SeatPosition;
}

export interface DetectedPattern {
  id: PatternId;
  fan: number;
  tiles?: Tile[];
}

type AllTiles = { all: Tile[]; melds: Meld[]; pair: Tile[]; isSpecial: boolean; specialForm?: string };

function getAllTiles(hand: Hand, decomp: HandDecomposition): AllTiles {
  const all = [...hand.concealed, ...(hand.drawnTile ? [hand.drawnTile] : [])];
  for (const m of hand.melds) all.push(...m.tiles);
  return {
    all,
    melds: [...(decomp.isSpecial ? [] : decomp.melds), ...hand.melds],
    pair: decomp.pair,
    isSpecial: decomp.isSpecial,
    specialForm: decomp.specialForm,
  };
}

// ─── Special forms ──────────────────────────────────────────────

export function detectThirteenOrphans(decomp: HandDecomposition): DetectedPattern | null {
  if (decomp.specialForm === 'thirteenOrphans') return { id: 'thirteenOrphans', fan: 88 };
  return null;
}

export function detectSevenPairs(hand: Hand, decomp: HandDecomposition): DetectedPattern | null {
  if (!decomp.isSpecial || decomp.specialForm !== 'sevenPairs') return null;

  const tiles = [...hand.concealed, ...(hand.drawnTile ? [hand.drawnTile] : [])];
  const groups = groupById(tiles);

  // Check for seven shifted pairs (all same suit, consecutive values)
  const suits = new Set(tiles.map(t => t.suit));
  if (suits.size === 1) {
    const sorted = [...tiles].sort((a, b) => a.value - b.value);
    let isShifted = true;
    for (let i = 0; i < sorted.length; i += 2) {
      if (i + 1 < sorted.length && sorted[i]!.value !== sorted[i + 1]!.value) { isShifted = false; break; }
      if (i > 0 && sorted[i]!.value !== sorted[i - 2]!.value + 1) { isShifted = false; break; }
    }
    if (isShifted && new Set(tiles.map(t => t.value)).size === 7) {
      return { id: 'sevenShiftedPairs', fan: 88 };
    }
  }

  return { id: 'sevenPairs', fan: 16 };
}

export function detectKnittedStraight(hand: Hand, decomp: HandDecomposition): DetectedPattern | null {
  if (decomp.specialForm === 'knittedStraight') return { id: 'knittedStraight', fan: 12 };
  return null;
}

// ─── Suit patterns ──────────────────────────────────────────────

export function detectSuitPatterns(hand: Hand, decomp: HandDecomposition): DetectedPattern[] {
  const results: DetectedPattern[] = [];
  const allTiles = getAllTiles(hand, decomp);
  const suitedTiles = allTiles.all.filter(t => isSuitedTile(t));
  const suits = new Set(suitedTiles.map(t => t.suit));
  const hasHonors = allTiles.all.some(t => isHonorTile(t));

  if (!hasHonors && suits.size === 1) {
    // Check Nine Gates
    const suit = [...suits][0]!;
    const values = suitedTiles.map(t => t.value).sort((a, b) => a - b);
    if (values.length === 14) {
      const needed = [1, 1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 9, 9];
      const nineGatesBase = [...needed];
      const extra = [...values];
      let match = true;
      for (const v of nineGatesBase) {
        const idx = extra.indexOf(v);
        if (idx === -1) { match = false; break; }
        extra.splice(idx, 1);
      }
      if (match) {
        results.push({ id: 'nineGates', fan: 88 });
        return results; // Excludes flush
      }
    }
    results.push({ id: 'halfFlush', fan: 6 }); // placeholder; replaced by full flush below
    // Full flush
    if (allTiles.all.every(t => isSuitedTile(t) && t.suit === suit)) {
      results.pop();
      // 24-fan full flush (清一色) — represented as halfFlush excluded by fullFlush
      // Actually COG calls this "Full Flush" at 24 fan; we use a fake id to keep things simple
      // We'll represent it as a special value in the calculator
    }
  } else if (suits.size === 1 && hasHonors) {
    results.push({ id: 'halfFlush', fan: 6 });
  } else if (suits.size <= 3 && !hasHonors) {
    // No special suit pattern (multiple suits, no honors = all simples possible)
  }

  // Upper/Lower Four
  const simpleValues = suitedTiles.map(t => t.value);
  if (simpleValues.length > 0) {
    if (simpleValues.every(v => v >= 6)) results.push({ id: 'upperFour', fan: 12 });
    if (simpleValues.every(v => v <= 4)) results.push({ id: 'lowerFour', fan: 12 });
    if (simpleValues.every(v => v >= 2 && v <= 8)) results.push({ id: 'allSimples', fan: 2 });
  }

  return results;
}

// ─── Terminal/Honor patterns ─────────────────────────────────────

export function detectTerminalHonorPatterns(hand: Hand, decomp: HandDecomposition): DetectedPattern[] {
  const results: DetectedPattern[] = [];
  const allTiles = getAllTiles(hand, decomp);

  const allTerminal = allTiles.all.every(t => isTerminalTile(t));
  const allHonor = allTiles.all.every(t => isHonorTile(t));
  const allTerminalOrHonor = allTiles.all.every(t => isTerminalOrHonor(t));
  const hasSimple = allTiles.all.some(t => isSimpleTile(t));
  const hasHonor = allTiles.all.some(t => isHonorTile(t));
  const hasTerminal = allTiles.all.some(t => isTerminalTile(t));

  if (allTerminal && !allHonor) results.push({ id: 'allTerminals', fan: 64 });
  else if (allHonor) results.push({ id: 'allHonors', fan: 48 });
  else if (allTerminalOrHonor) results.push({ id: 'allTerminalsAndHonors', fan: 24 });

  if (!hasSimple && !allTerminalOrHonor) {
    // All tiles are terminals or honors — covered above
  }

  // Outside hand: every meld and pair contains at least one terminal or honor
  if (!decomp.isSpecial && allTiles.melds.length > 0) {
    const outsideHand = allTiles.melds.every(m => m.tiles.some(t => isTerminalOrHonor(t)))
      && allTiles.pair.some(t => isTerminalOrHonor(t));
    if (outsideHand) results.push({ id: 'outsideHand', fan: 4 });
  }

  // No honored tiles
  if (!hasHonor) results.push({ id: 'noHonoredTiles', fan: 1 });

  return results;
}

// ─── Meld composition patterns ───────────────────────────────────

export function detectMeldPatterns(hand: Hand, decomp: HandDecomposition): DetectedPattern[] {
  if (decomp.isSpecial) return [];
  const results: DetectedPattern[] = [];
  const melds = decomp.melds;
  const pairTiles = decomp.pair;

  const pongs = melds.filter(m => m.type === 'pong' || m.type === 'kong');
  const chows = melds.filter(m => m.type === 'chow');
  const kongs = melds.filter(m => m.type === 'kong');
  const concealedPongs = pongs.filter(m => m.isConcealed);

  if (pongs.length === 4) results.push({ id: 'allPungs', fan: 6 });
  if (chows.length === 4 && pairTiles.length === 2) results.push({ id: 'allChows', fan: 2 });

  // Kong counts
  const meldedKongs = kongs.filter(m => !m.isConcealed);
  const concealedKongs = kongs.filter(m => m.isConcealed);

  if (kongs.length === 4) results.push({ id: 'fourKongs', fan: 88 });
  else if (kongs.length === 3) results.push({ id: 'threeKongs', fan: 24 });
  else if (meldedKongs.length === 2) results.push({ id: 'twoMeldedKongs', fan: 4 });
  else if (meldedKongs.length === 1) results.push({ id: 'meldedKong', fan: 8 });
  if (concealedKongs.length >= 1) results.push({ id: 'concealedKong', fan: 8 });

  // Concealed pungs
  if (concealedPongs.length >= 4) results.push({ id: 'fourConcealedPungs', fan: 48 });
  else if (concealedPongs.length >= 2) results.push({ id: 'twoConcealedPungs', fan: 2 });

  // Pung of terminals or honors
  const termHonorPungs = pongs.filter(m => isTerminalOrHonor(m.tiles[0]!));
  for (const _ of termHonorPungs) results.push({ id: 'pungOfTerminalsOrHonors', fan: 1 });

  return results;
}

// ─── Sequence/Chow patterns ──────────────────────────────────────

export function detectSequencePatterns(hand: Hand, decomp: HandDecomposition): DetectedPattern[] {
  if (decomp.isSpecial) return [];
  const results: DetectedPattern[] = [];
  const chows = decomp.melds.filter(m => m.type === 'chow');
  if (chows.length < 2) return results;

  // Pure double chow: two identical chows
  const chowIds = chows.map(m => m.tiles.map(t => t.id).sort().join(','));
  for (let i = 0; i < chowIds.length; i++) {
    for (let j = i + 1; j < chowIds.length; j++) {
      if (chowIds[i] === chowIds[j]) {
        results.push({ id: 'pureDoubleChow', fan: 1 });
      }
    }
  }

  // Mixed double chow: same values but different suits
  const chowValues = chows.map(m => ({ suit: m.tiles[0]!.suit, low: m.tiles[0]!.value }));
  for (let i = 0; i < chowValues.length; i++) {
    for (let j = i + 1; j < chowValues.length; j++) {
      const a = chowValues[i]!;
      const b = chowValues[j]!;
      if (a.suit !== b.suit && a.low === b.low) {
        results.push({ id: 'mixedDoubleChow', fan: 1 });
      }
    }
  }

  // Short straight: consecutive chows in same suit (e.g., 1-2-3 + 4-5-6)
  for (let i = 0; i < chowValues.length; i++) {
    for (let j = i + 1; j < chowValues.length; j++) {
      const a = chowValues[i]!;
      const b = chowValues[j]!;
      if (a.suit === b.suit && Math.abs(a.low - b.low) === 3) {
        results.push({ id: 'shortStraight', fan: 1 });
      }
    }
  }

  // Terminal chow pair: 1-2-3 + 7-8-9 same suit
  const sameSuitChows = chows.filter(m => {
    const first = m.tiles[0];
    const last = m.tiles[m.tiles.length - 1];
    return first && last && (first.value === 1 || last.value === 9);
  });
  const terminalLow = chows.filter(m => m.tiles[0]?.value === 1);
  const terminalHigh = chows.filter(m => m.tiles[m.tiles.length - 1]?.value === 9);
  for (const lo of terminalLow) {
    for (const hi of terminalHigh) {
      if (lo.tiles[0]?.suit === hi.tiles[0]?.suit) {
        results.push({ id: 'twoTerminalChows', fan: 1 });
      }
    }
  }

  // Mixed straight: 1-2-3, 4-5-6, 7-8-9 across three suits
  if (chows.length >= 3) {
    const byLow = new Map<number, { suit: string }[]>();
    for (const c of chowValues) {
      const arr = byLow.get(c.low) ?? [];
      arr.push(c);
      byLow.set(c.low, arr);
    }
    const suit1 = byLow.get(1) ?? [];
    const suit4 = byLow.get(4) ?? [];
    const suit7 = byLow.get(7) ?? [];
    if (suit1.length > 0 && suit4.length > 0 && suit7.length > 0) {
      const usedSuits = new Set([...suit1.map(s => s.suit), ...suit4.map(s => s.suit), ...suit7.map(s => s.suit)]);
      if (usedSuits.size === 3) results.push({ id: 'mixedStraight', fan: 16 });
    }
  }

  return results;
}

// ─── Wind/Dragon patterns ─────────────────────────────────────────

export function detectHonorPatterns(
  hand: Hand,
  decomp: HandDecomposition,
  ctx: WinContext,
): DetectedPattern[] {
  if (decomp.isSpecial) return [];
  const results: DetectedPattern[] = [];

  // decomp.melds already includes hand.melds (via existingMelds in decompose)
  const allMelds = decomp.melds;
  const pongs = allMelds.filter(m => m.type === 'pong' || m.type === 'kong');

  const dragonPungs = pongs.filter(m => m.tiles[0]?.suit === 'dragon');
  const windPungs = pongs.filter(m => m.tiles[0]?.suit === 'wind');

  // Dragon patterns
  if (dragonPungs.length === 3) results.push({ id: 'bigThreeDragons', fan: 88 });
  else if (dragonPungs.length === 2) {
    // Little three dragons: 2 dragon pungs + dragon pair
    const pair = decomp.pair;
    if (pair.length === 2 && pair[0]?.suit === 'dragon') {
      results.push({ id: 'littleThreeDragons', fan: 48 });
    }
  }
  for (const _ of dragonPungs) results.push({ id: 'dragonPung', fan: 6 });

  // Dragon pair
  const pair = decomp.pair;
  if (pair.length === 2 && pair[0]?.suit === 'dragon') results.push({ id: 'dragonPair', fan: 2 });

  // Wind patterns
  const windIds = windPungs.map(m => m.tiles[0]?.id);
  if (windIds.includes(ctx.seatWind === 'east' ? 'we' : ctx.seatWind === 'south' ? 'ws' : ctx.seatWind === 'west' ? 'ww' : 'wn')) {
    results.push({ id: 'seatWind', fan: 4 });
  }
  if (windIds.includes(ctx.roundWind === 'east' ? 'we' : ctx.roundWind === 'south' ? 'ws' : ctx.roundWind === 'west' ? 'ww' : 'wn')) {
    results.push({ id: 'roundWind', fan: 4 });
  }

  const seatWindPair = pair.length === 2 && pair[0]?.suit === 'wind' &&
    pair[0]?.id === (ctx.seatWind === 'east' ? 'we' : ctx.seatWind === 'south' ? 'ws' : ctx.seatWind === 'west' ? 'ww' : 'wn');
  const roundWindPair = pair.length === 2 && pair[0]?.suit === 'wind' &&
    pair[0]?.id === (ctx.roundWind === 'east' ? 'we' : ctx.roundWind === 'south' ? 'ws' : ctx.roundWind === 'west' ? 'ww' : 'wn');
  if (seatWindPair) results.push({ id: 'seatWindPair', fan: 2 });
  if (roundWindPair) results.push({ id: 'roundWindPair', fan: 2 });

  // Big/Little Four Winds
  const allWindIds = new Set(['we', 'ws', 'ww', 'wn']);
  const pungWindIds = new Set(windPungs.map(m => m.tiles[0]!.id));
  if (pungWindIds.size === 4) {
    results.push({ id: 'bigFourWinds', fan: 88 });
  } else if (pungWindIds.size === 3) {
    const pairId = pair[0]?.id;
    if (pairId && allWindIds.has(pairId) && !pungWindIds.has(pairId)) {
      results.push({ id: 'littleFourWinds', fan: 48 });
    } else {
      results.push({ id: 'bigThreeWinds', fan: 12 });
    }
  } else if (pungWindIds.size === 2) {
    const pairId = pair[0]?.id;
    if (pairId && allWindIds.has(pairId) && !pungWindIds.has(pairId)) {
      results.push({ id: 'littleThreeWinds', fan: 16 });
    }
  }

  return results;
}

// ─── Win method patterns ──────────────────────────────────────────

export function detectWinMethodPatterns(ctx: WinContext): DetectedPattern[] {
  const results: DetectedPattern[] = [];

  if (ctx.isSelfDraw) results.push({ id: 'selfDraw', fan: 1 });
  if (ctx.isLastTileOfWall && ctx.isSelfDraw) results.push({ id: 'lastTileDraw', fan: 8 });
  if (ctx.isLastTileOfWall && !ctx.isSelfDraw) results.push({ id: 'lastTileClaim', fan: 8 });
  if (ctx.isKongWin) results.push({ id: 'outWithReplacementTile', fan: 8 });
  if (ctx.isRobbingKong) results.push({ id: 'robbingTheKong', fan: 8 });
  if (ctx.isLastTileInGame) results.push({ id: 'lastTile', fan: 4 });

  return results;
}

// ─── Bonus tiles ──────────────────────────────────────────────────

export function detectBonusPatterns(hand: Hand): DetectedPattern[] {
  return hand.bonusTiles.map(() => ({ id: 'flowerTile' as PatternId, fan: 1 }));
}

// ─── Concealment ──────────────────────────────────────────────────

export function detectConcealmentPatterns(hand: Hand, ctx: WinContext): DetectedPattern[] {
  const results: DetectedPattern[] = [];
  const hasOpenMelds = hand.melds.some(m => !m.isConcealed);

  if (!hasOpenMelds) {
    if (!ctx.isSelfDraw) {
      results.push({ id: 'fullyConcealed', fan: 4 });
    } else {
      results.push({ id: 'concealedHand', fan: 2 });
    }
  }

  return results;
}

// ─── All Green check ─────────────────────────────────────────────

const GREEN_IDS = new Set(['2b', '3b', '4b', '6b', '8b', 'dg']);

export function detectAllGreen(hand: Hand, decomp: HandDecomposition): DetectedPattern | null {
  const allTiles = [...hand.concealed, ...(hand.drawnTile ? [hand.drawnTile] : [])];
  for (const m of hand.melds) allTiles.push(...m.tiles);
  if (allTiles.every(t => GREEN_IDS.has(t.id))) {
    return { id: 'allGreen', fan: 88 };
  }
  return null;
}

// ─── Tile hog ────────────────────────────────────────────────────

export function detectTileHog(hand: Hand, decomp: HandDecomposition): DetectedPattern[] {
  if (decomp.isSpecial) return [];
  const allTiles = [...hand.concealed, ...(hand.drawnTile ? [hand.drawnTile] : [])];
  for (const m of hand.melds) allTiles.push(...m.tiles);
  const groups = groupById(allTiles);
  const results: DetectedPattern[] = [];
  for (const [, group] of groups) {
    if (group.length === 4 && !decomp.melds.some(m => m.type === 'kong')) {
      results.push({ id: 'tileHog', fan: 2 });
    }
  }
  return results;
}
