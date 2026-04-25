import { shantenForHand, getWaitingTiles } from '@/lib/engine/shanten';
import { canWinWithTile } from '@/lib/engine/winCondition';
import { chooseBestDiscard, determineGamePhase } from './discard';
import { evaluateClaim } from './claim';
import { dangerRating } from './safetyFilter';
import type { GameState } from '@/lib/engine/gameFlow';
import type { Hand, MeldOption, SeatPosition, Tile } from '@/lib/tiles/types';

export type BotAction =
  | { type: 'discard'; tile: Tile }
  | { type: 'claim'; meldType: string; tiles: Tile[] }
  | { type: 'skip' };

/** Natural delay in ms before bot acts (simulates thinking) */
export function botDelay(speed: 'slow' | 'normal' | 'fast' = 'normal'): number {
  const base = { slow: 1500, normal: 900, fast: 400 }[speed];
  const variance = base * 0.4;
  return base + (Math.random() * variance * 2 - variance);
}

/** Main bot decision: what to discard on the bot's turn */
export function botChooseDiscard(
  seat: SeatPosition,
  state: GameState,
): Tile {
  const hand = state.players[seat].hand;
  const gamePhase = determineGamePhase(state.wall.length);
  const shanten = shantenForHand(hand);

  // Phase 3 (tenpai): prioritize safety heavily
  if (shanten === 0) {
    const waiting = getWaitingTiles(hand);
    const waitingIds = new Set(waiting.map(t => t.id));
    // Already tenpai — should not need to discard unless we drew a non-improving tile
    return chooseBestDiscard(hand, seat, state, 'late');
  }

  return chooseBestDiscard(hand, seat, state, gamePhase);
}

/** Bot decision on whether to claim a discard */
export function botDecideClaim(
  seat: SeatPosition,
  discard: Tile,
  options: MeldOption[],
  state: GameState,
): BotAction {
  const hand = state.players[seat].hand;
  const decision = evaluateClaim(discard, hand, options, seat, state);

  if (!decision.shouldClaim || !decision.option) {
    return { type: 'skip' };
  }

  const opt = decision.option;
  if (opt.type === 'mahjong') return { type: 'claim', meldType: 'mahjong', tiles: [] };

  return {
    type: 'claim',
    meldType: opt.type,
    tiles: opt.tiles,
  };
}
