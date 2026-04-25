import type { GamePhase, Hand, MeldOption, SeatPosition, Tile } from '@/lib/tiles/types';

export type { SeatPosition, GamePhase };

export interface PlayerState {
  seat: SeatPosition;
  hand: Hand;
  score: number;
  isBot: boolean;
  isDealer: boolean;
  discardPond: Tile[];
}

export interface ClaimWindowState {
  discard: Tile;
  discardedBy: SeatPosition;
  availableClaims: { seat: SeatPosition; options: MeldOption[] }[];
  pendingSkips: SeatPosition[];
  expiresAt: number;
}

export interface GameAction {
  type: 'draw' | 'discard' | 'claim' | 'skip' | 'kong' | 'win';
  seat: SeatPosition;
  tile?: Tile;
  meldType?: string;
  meldTiles?: Tile[];
  timestamp: number;
}

export interface GameStateData {
  phase: GamePhase;
  roundWind: SeatPosition;
  dealerSeat: SeatPosition;
  activeSeat: SeatPosition;
  humanSeat: SeatPosition;
  players: Record<SeatPosition, PlayerState>;
  wall: Tile[];
  deadWall: Tile[];
  lastDiscard?: Tile;
  lastDiscardBy?: SeatPosition;
  claimWindow?: ClaimWindowState;
  winner?: SeatPosition;
  winTile?: Tile;
  isSelfDraw?: boolean;
  history: GameAction[];
  seed: string;
  roundNumber: number;
  turnNumber: number;
}
