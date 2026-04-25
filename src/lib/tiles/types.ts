import type { TileId, Suit } from '@/constants/tiles';
import type { SeatPosition } from '@/constants/rules';

export type { TileId, Suit, SeatPosition };

export interface Tile {
  id: TileId;
  suit: Suit;
  value: number;
  isBonus: boolean;
  isTerminal: boolean;
  isHonor: boolean;
  /** Runtime instance key to distinguish duplicates (e.g. two '3c' tiles) */
  key: string;
}

export type MeldType = 'chow' | 'pong' | 'kong' | 'pair';

export interface Meld {
  type: MeldType;
  tiles: Tile[];
  isConcealed: boolean;
  claimedFrom?: SeatPosition;
}

export interface Hand {
  concealed: Tile[];
  melds: Meld[];
  bonusTiles: Tile[];
  drawnTile?: Tile;
}

export type GamePhase =
  | 'dealing'
  | 'playing'
  | 'claiming'
  | 'scoring'
  | 'ended';

export type MeldOption =
  | { type: 'chow'; tiles: [Tile, Tile, Tile] }
  | { type: 'pong'; tiles: [Tile, Tile, Tile] }
  | { type: 'kong'; tiles: [Tile, Tile, Tile, Tile] }
  | { type: 'mahjong' };

export interface ClaimOption {
  seat: SeatPosition;
  options: MeldOption[];
}
