import { SEAT_ORDER } from '@/constants/rules';
import { getClaimOptions } from './melds';
import { canWinWithTile } from './winCondition';
import type { ClaimOption, GamePhase, Hand, SeatPosition, Tile } from '@/lib/tiles/types';

export interface PlayerState {
  seat: SeatPosition;
  hand: Hand;
  score: number;
  isBot: boolean;
  isDealer: boolean;
  discardPond: Tile[];
}

export interface GameAction {
  type: 'draw' | 'discard' | 'claim' | 'skip' | 'kong' | 'win';
  seat: SeatPosition;
  tile?: Tile;
  meldType?: string;
  meldTiles?: Tile[];
  timestamp: number;
}

export interface GameState {
  phase: GamePhase;
  roundWind: SeatPosition;
  dealerSeat: SeatPosition;
  activeSeat: SeatPosition;
  players: Record<SeatPosition, PlayerState>;
  wall: Tile[];
  deadWall: Tile[];
  lastDiscard?: Tile;
  lastDiscardBy?: SeatPosition;
  claimWindow?: ClaimWindow;
  winner?: SeatPosition;
  winTile?: Tile;
  isSelfDraw?: boolean;
  history: GameAction[];
  seed: string;
  roundNumber: number;
  turnNumber: number;
}

export interface ClaimWindow {
  discard: Tile;
  discardedBy: SeatPosition;
  availableClaims: ClaimOption[];
  pendingSkips: SeatPosition[];
}

export function nextSeat(seat: SeatPosition): SeatPosition {
  const idx = SEAT_ORDER.indexOf(seat);
  return SEAT_ORDER[(idx + 1) % 4]!;
}

/** Build claim window after a discard */
export function buildClaimWindow(
  discard: Tile,
  discardedBy: SeatPosition,
  players: Record<SeatPosition, PlayerState>,
): ClaimWindow {
  const claims: ClaimOption[] = [];

  for (const seat of SEAT_ORDER) {
    if (seat === discardedBy) continue;
    const { hand } = players[seat];
    const canChow = nextSeat(discardedBy) === seat;
    const meldOptions = getClaimOptions(discard, hand, canChow);
    const canWin = canWinWithTile(discard, hand);

    const options = [...meldOptions];
    if (canWin) options.push({ type: 'mahjong' });

    if (options.length > 0) {
      claims.push({ seat, options });
    }
  }

  return {
    discard,
    discardedBy,
    availableClaims: claims,
    pendingSkips: [],
  };
}

/** Check if all non-discarding players have skipped */
export function allSkipped(window: ClaimWindow, discardedBy: SeatPosition): boolean {
  for (const seat of SEAT_ORDER) {
    if (seat === discardedBy) continue;
    if (!window.pendingSkips.includes(seat)) return false;
  }
  return true;
}

/** Priority ordering: mahjong > kong > pong > chow */
const CLAIM_PRIORITY = { mahjong: 4, kong: 3, pong: 2, chow: 1 };

export function highestPriorityClaim(
  claims: ClaimOption[],
): { seat: SeatPosition; type: string } | null {
  let best: { seat: SeatPosition; type: string; priority: number } | null = null;

  for (const claim of claims) {
    for (const opt of claim.options) {
      const priority = CLAIM_PRIORITY[opt.type as keyof typeof CLAIM_PRIORITY] ?? 0;
      if (!best || priority > best.priority) {
        best = { seat: claim.seat, type: opt.type, priority };
      }
    }
  }

  return best ? { seat: best.seat, type: best.type } : null;
}

export function isExhaustiveDraw(state: { wall: Tile[] }): boolean {
  return state.wall.length === 0;
}
