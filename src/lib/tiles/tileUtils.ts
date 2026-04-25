import type { Tile, Meld } from './types';

const SUIT_ORDER = { circles: 0, bamboo: 1, characters: 2, wind: 3, dragon: 4, bonus: 5 };

export function compareTiles(a: Tile, b: Tile): number {
  const suitDiff = SUIT_ORDER[a.suit] - SUIT_ORDER[b.suit];
  return suitDiff !== 0 ? suitDiff : a.value - b.value;
}

export function sortTiles(tiles: Tile[]): Tile[] {
  return [...tiles].sort(compareTiles);
}

export function tilesEqual(a: Tile, b: Tile): boolean {
  return a.id === b.id;
}

export function tileKey(tile: Tile): string {
  return tile.id;
}

export function tileToString(tile: Tile): string {
  return `${tile.id}(${tile.key})`;
}

export function isHonorTile(tile: Tile): boolean {
  return tile.isHonor;
}

export function isTerminalTile(tile: Tile): boolean {
  return tile.isTerminal;
}

export function isSuitedTile(tile: Tile): boolean {
  return tile.suit === 'circles' || tile.suit === 'bamboo' || tile.suit === 'characters';
}

export function isSimpleTile(tile: Tile): boolean {
  return isSuitedTile(tile) && !tile.isTerminal;
}

export function isTerminalOrHonor(tile: Tile): boolean {
  return tile.isTerminal || tile.isHonor;
}

export function isBonusTile(tile: Tile): boolean {
  return tile.isBonus;
}

/** Group tiles by their id, returning a map of id → tiles */
export function groupById(tiles: Tile[]): Map<string, Tile[]> {
  const map = new Map<string, Tile[]>();
  for (const tile of tiles) {
    const group = map.get(tile.id) ?? [];
    group.push(tile);
    map.set(tile.id, group);
  }
  return map;
}

/** Count unique suits in a tile list (excluding bonus) */
export function countSuits(tiles: Tile[]): Set<string> {
  const suits = new Set<string>();
  for (const t of tiles) {
    if (!t.isBonus) suits.add(t.suit);
  }
  return suits;
}

/** All tiles from hand concealed + melds (excluding bonus) */
export function allHandTiles(hand: { concealed: Tile[]; melds: Meld[]; bonusTiles: Tile[]; drawnTile?: Tile }): Tile[] {
  const tiles = [...hand.concealed];
  if (hand.drawnTile) tiles.push(hand.drawnTile);
  for (const meld of hand.melds) tiles.push(...meld.tiles);
  return tiles;
}
