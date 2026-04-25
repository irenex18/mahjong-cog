import { isSuitedTile, tilesEqual } from '@/lib/tiles/tileUtils';
import type { Hand, Meld, MeldOption, Tile } from '@/lib/tiles/types';

/** Find all tiles in concealed matching an id */
function findMatches(tiles: Tile[], targetId: string, count: number): Tile[][] {
  const matches = tiles.filter(t => t.id === targetId);
  if (matches.length < count) return [];
  // Return the first `count` matches as a single combination
  return [matches.slice(0, count)];
}

export function canPong(tile: Tile, hand: Hand): boolean {
  return hand.concealed.filter(t => tilesEqual(t, tile)).length >= 2;
}

export function canKong(tile: Tile, hand: Hand, isConcealed = false): boolean {
  if (isConcealed) {
    return hand.concealed.filter(t => tilesEqual(t, tile)).length === 4;
  }
  // Open kong from discard
  return hand.concealed.filter(t => tilesEqual(t, tile)).length >= 3;
}

export function getValidChows(tile: Tile, hand: Hand): [Tile, Tile, Tile][] {
  if (!isSuitedTile(tile)) return [];
  const { suit, value } = tile;
  const concealedOfSuit = hand.concealed.filter(t => t.suit === suit);

  const chows: [Tile, Tile, Tile][] = [];

  // Three possible chow patterns: tile is lower, middle, or upper of sequence
  const patterns: [number, number][] = [
    [value + 1, value + 2],
    [value - 1, value + 1],
    [value - 2, value - 1],
  ];

  for (const [a, b] of patterns) {
    if (a < 1 || b < 1 || a > 9 || b > 9) continue;
    const tileA = concealedOfSuit.find(t => t.value === a);
    const tileB = concealedOfSuit.find(t => t.value === b);
    if (tileA && tileB) {
      // Sort by value for canonical ordering
      const sorted = [tile, tileA, tileB].sort((x, y) => x.value - y.value);
      chows.push(sorted as [Tile, Tile, Tile]);
    }
  }

  return chows;
}

export function getPongTiles(tile: Tile, hand: Hand): [Tile, Tile, Tile] | null {
  const matches = hand.concealed.filter(t => tilesEqual(t, tile));
  if (matches.length < 2) return null;
  return [tile, matches[0]!, matches[1]!];
}

export function getKongTiles(tile: Tile, hand: Hand): [Tile, Tile, Tile, Tile] | null {
  const matches = hand.concealed.filter(t => tilesEqual(t, tile));
  if (matches.length < 3) return null;
  return [tile, matches[0]!, matches[1]!, matches[2]!];
}

export function buildPongMeld(tiles: [Tile, Tile, Tile], isConcealed: boolean): Meld {
  return { type: 'pong', tiles, isConcealed };
}

export function buildKongMeld(tiles: [Tile, Tile, Tile, Tile], isConcealed: boolean): Meld {
  return { type: 'kong', tiles, isConcealed };
}

export function buildChowMeld(tiles: [Tile, Tile, Tile]): Meld {
  return { type: 'chow', tiles, isConcealed: false };
}

/** All claim options for a given discard tile against a hand */
export function getClaimOptions(tile: Tile, hand: Hand, canChow: boolean): MeldOption[] {
  const options: MeldOption[] = [];

  if (canChow) {
    for (const chowTiles of getValidChows(tile, hand)) {
      options.push({ type: 'chow', tiles: chowTiles });
    }
  }

  if (canPong(tile, hand)) {
    const pongTiles = getPongTiles(tile, hand);
    if (pongTiles) options.push({ type: 'pong', tiles: pongTiles });
  }

  if (canKong(tile, hand)) {
    const kongTiles = getKongTiles(tile, hand);
    if (kongTiles) options.push({ type: 'kong', tiles: kongTiles });
  }

  return options;
}

/** Remove specific tiles from concealed hand */
export function removeTilesFromHand(hand: Hand, tilesToRemove: Tile[]): Hand {
  const remaining = [...hand.concealed];
  for (const tile of tilesToRemove) {
    const idx = remaining.findIndex(t => t.key === tile.key);
    if (idx !== -1) remaining.splice(idx, 1);
  }
  return { ...hand, concealed: remaining };
}

// Expose for use in other modules
export { findMatches };
