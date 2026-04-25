import { shantenForHand } from '@/lib/engine/shanten';
import { dangerRating } from './safetyFilter';
import type { GameState, PlayerState } from '@/lib/engine/gameFlow';
import type { Hand, SeatPosition, Tile } from '@/lib/tiles/types';

interface DiscardCandidate {
  tile: Tile;
  shanten: number;
  danger: number;
  score: number;
}

/** Remove a tile from a hand and return the resulting hand for evaluation */
function handWithoutTile(hand: Hand, tile: Tile): Hand {
  const concealed = hand.concealed.filter(t => t.key !== tile.key);
  const drawnTile = hand.drawnTile?.key === tile.key ? undefined : hand.drawnTile;
  return { ...hand, concealed, drawnTile };
}

/** Prefer to discard isolated honors/terminals when shanten is equal */
function strategicBonus(tile: Tile, hand: Hand): number {
  if (tile.isHonor) return 0.2; // Honors are usually less useful
  if (tile.isTerminal) return 0.1;
  return 0;
}

export function chooseBestDiscard(
  hand: Hand,
  seat: SeatPosition,
  state: GameState,
  gamePhase: 'early' | 'mid' | 'late',
): Tile {
  const allTiles = [...hand.concealed, ...(hand.drawnTile ? [hand.drawnTile] : [])];

  if (allTiles.length === 0) throw new Error('No tiles to discard');

  const candidates: DiscardCandidate[] = [];

  const currentShanten = shantenForHand(hand);

  for (const tile of allTiles) {
    const afterDiscard = handWithoutTile(hand, tile);
    const newShanten = shantenForHand(afterDiscard);

    const danger = dangerRating(tile, seat, state.players);
    const strategic = strategicBonus(tile, afterDiscard);

    // Primary objective: minimize shanten
    // Secondary: minimize danger (weighted by game phase)
    const dangerWeight = gamePhase === 'late' ? 0.5 : gamePhase === 'mid' ? 0.2 : 0.05;

    // Lower score = better discard
    const score = newShanten * 10 - strategic + danger * dangerWeight;

    candidates.push({ tile, shanten: newShanten, danger, score });
  }

  // Sort by score ascending (lower = better)
  candidates.sort((a, b) => a.score - b.score);

  return candidates[0]!.tile;
}

export function determineGamePhase(wallSize: number): 'early' | 'mid' | 'late' {
  if (wallSize > 45) return 'early';
  if (wallSize > 15) return 'mid';
  return 'late';
}
