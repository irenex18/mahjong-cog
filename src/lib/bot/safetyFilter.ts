import type { PlayerState } from '@/lib/engine/gameFlow';
import type { SeatPosition, Tile } from '@/lib/tiles/types';

/** Tiles that have been discarded by opponents — safe to discard (basic furiten heuristic) */
export function getSafeTileIds(
  seat: SeatPosition,
  players: Record<SeatPosition, PlayerState>,
): Set<string> {
  const safe = new Set<string>();
  for (const [s, player] of Object.entries(players) as [SeatPosition, PlayerState][]) {
    if (s === seat) continue;
    for (const tile of player.discardPond) {
      safe.add(tile.id);
    }
  }
  return safe;
}

/** 0 = completely safe, 1 = very dangerous */
export function dangerRating(
  tile: Tile,
  seat: SeatPosition,
  players: Record<SeatPosition, PlayerState>,
): number {
  const safe = getSafeTileIds(seat, players);

  // Already discarded by someone → safe
  if (safe.has(tile.id)) return 0;

  // Honor/terminal tiles that haven't been seen are moderate danger
  if (tile.isHonor || tile.isTerminal) return 0.4;

  // Mid-value tiles (4-6) are most dangerous — can complete many sequences
  if (tile.value >= 4 && tile.value <= 6) return 0.7;

  // Edge tiles (2-3, 7-8) are moderate
  if ((tile.value >= 2 && tile.value <= 3) || (tile.value >= 7 && tile.value <= 8)) return 0.5;

  // Terminals (1, 9) have lower danger
  return 0.3;
}
