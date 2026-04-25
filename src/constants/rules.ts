export const MIN_WIN_FAN = 8;
export const HAND_SIZE = 13;
export const EAST_HAND_SIZE = 14;
export const DEAD_WALL_SIZE = 14;
export const NUM_PLAYERS = 4;
export const BASE_POINTS = 8;
export const ROUNDS = 4;

export const SEAT_ORDER = ['east', 'south', 'west', 'north'] as const;
export type SeatPosition = (typeof SEAT_ORDER)[number];

export const CLAIM_WINDOW_MS = 3000;
