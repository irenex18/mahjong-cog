import { BASE_POINTS, MIN_WIN_FAN } from '@/constants/rules';
import type { SeatPosition } from '@/constants/rules';
import type { Hand } from '@/lib/tiles/types';
import type { HandDecomposition } from '../winCondition';
import { decomposeHand } from '../winCondition';
import type { DetectedPattern, WinContext } from './patterns';
import {
  detectThirteenOrphans,
  detectSevenPairs,
  detectKnittedStraight,
  detectSuitPatterns,
  detectTerminalHonorPatterns,
  detectMeldPatterns,
  detectSequencePatterns,
  detectHonorPatterns,
  detectWinMethodPatterns,
  detectBonusPatterns,
  detectConcealmentPatterns,
  detectAllGreen,
  detectTileHog,
} from './patterns';
import { applyPrinciples } from './principles';

export interface PointTransfer {
  from: SeatPosition;
  to: SeatPosition;
  amount: number;
}

export interface ScoringResult {
  patterns: DetectedPattern[];
  totalFan: number;
  isValid: boolean;
  pointTransfers: PointTransfer[];
  decomposition?: HandDecomposition;
}

function detectAllPatterns(
  hand: Hand,
  decomp: HandDecomposition,
  ctx: WinContext,
): DetectedPattern[] {
  const raw: DetectedPattern[] = [];

  // Special forms (mutually exclusive, checked first)
  const thirteenOrphans = detectThirteenOrphans(decomp);
  if (thirteenOrphans) return [thirteenOrphans, ...detectWinMethodPatterns(ctx), ...detectBonusPatterns(hand)];

  const sevenPairs = detectSevenPairs(hand, decomp);
  if (sevenPairs) {
    raw.push(sevenPairs);
    raw.push(...detectWinMethodPatterns(ctx));
    raw.push(...detectBonusPatterns(hand));
    raw.push(...detectConcealmentPatterns(hand, ctx));
    return applyPrinciples(raw);
  }

  const knittedStraight = detectKnittedStraight(hand, decomp);
  if (knittedStraight) {
    raw.push(knittedStraight);
    raw.push(...detectTerminalHonorPatterns(hand, decomp));
    raw.push(...detectWinMethodPatterns(ctx));
    raw.push(...detectBonusPatterns(hand));
    return applyPrinciples(raw);
  }

  // Check All Green
  const allGreen = detectAllGreen(hand, decomp);
  if (allGreen) raw.push(allGreen);

  raw.push(...detectSuitPatterns(hand, decomp));
  raw.push(...detectTerminalHonorPatterns(hand, decomp));
  raw.push(...detectMeldPatterns(hand, decomp));
  raw.push(...detectSequencePatterns(hand, decomp));
  raw.push(...detectHonorPatterns(hand, decomp, ctx));
  raw.push(...detectWinMethodPatterns(ctx));
  raw.push(...detectBonusPatterns(hand));
  raw.push(...detectConcealmentPatterns(hand, ctx));
  raw.push(...detectTileHog(hand, decomp));

  return applyPrinciples(raw);
}

export function scoreHand(hand: Hand, ctx: WinContext): ScoringResult {
  const decompositions = decomposeHand(hand);
  if (decompositions.length === 0) {
    return { patterns: [], totalFan: 0, isValid: false, pointTransfers: [] };
  }

  // Freedom to Choose: try all decompositions and pick highest-scoring
  let bestPatterns: DetectedPattern[] = [];
  let bestFan = -Infinity;
  let bestDecomp: HandDecomposition = decompositions[0]!;

  for (const decomp of decompositions) {
    const patterns = detectAllPatterns(hand, decomp, ctx);
    const fan = patterns.reduce((sum, p) => sum + p.fan, 0);
    if (fan > bestFan) {
      bestFan = fan;
      bestPatterns = patterns;
      bestDecomp = decomp;
    }
  }

  const isValid = bestFan >= MIN_WIN_FAN;
  const transfers = isValid
    ? calculatePointTransfers(bestFan, ctx.isSelfDraw, ctx.seatWind, ctx.roundWind, ctx.discardedBy)
    : [];

  return {
    patterns: bestPatterns,
    totalFan: bestFan,
    isValid,
    pointTransfers: transfers,
    decomposition: bestDecomp,
  };
}

export function calculatePointTransfers(
  totalFan: number,
  isSelfDraw: boolean,
  winnerSeat: SeatPosition,
  dealerSeat: SeatPosition,
  discardedBy?: SeatPosition,
): PointTransfer[] {
  const transfers: PointTransfer[] = [];
  const SEAT_ORDER: SeatPosition[] = ['east', 'south', 'west', 'north'];
  const otherSeats = SEAT_ORDER.filter(s => s !== winnerSeat);
  const isDealer = winnerSeat === dealerSeat;

  const fanValue = totalFan;
  const base = BASE_POINTS;

  if (isSelfDraw) {
    // All three opponents pay the winner
    for (const seat of otherSeats) {
      const isOpponentDealer = seat === dealerSeat;
      // Dealer pays double
      const amount = base + (isOpponentDealer ? fanValue * 2 : fanValue);
      transfers.push({ from: seat, to: winnerSeat, amount });
    }
  } else if (discardedBy) {
    // Only the discarder pays
    const isDiscarderDealer = discardedBy === dealerSeat;
    const amount = base * 3 + (isDealer ? fanValue * 2 : fanValue);
    transfers.push({ from: discardedBy, to: winnerSeat, amount });
  }

  return transfers;
}
