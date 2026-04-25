import { removeTilesFromHand } from './melds';
import type { Hand, Meld, MeldType, SeatPosition, Tile } from '@/lib/tiles/types';

interface DrawResult {
  hand: Hand;
  tile: Tile;
  wallRemaining: Tile[];
}

function replaceBonusTile(hand: Hand, wall: Tile[]): { hand: Hand; wall: Tile[] } {
  const updated = { ...hand, concealed: [...hand.concealed], bonusTiles: [...hand.bonusTiles] };
  const newWall = [...wall];
  let i = updated.concealed.length - 1;

  // Check only the last tile (the one just drawn)
  const last = updated.concealed[i];
  if (last?.isBonus) {
    updated.bonusTiles.push(last);
    updated.concealed.splice(i, 1);
    const replacement = newWall.pop();
    if (replacement) {
      if (replacement.isBonus) {
        updated.bonusTiles.push(replacement);
      } else {
        updated.concealed.push(replacement);
      }
    }
  }
  return { hand: updated, wall: newWall };
}

export function drawTile(wall: Tile[], hand: Hand): DrawResult {
  const newWall = [...wall];
  const tile = newWall.shift();
  if (!tile) throw new Error('Wall is empty');

  let newHand: Hand;
  let actualWall = newWall;

  if (tile.isBonus) {
    const withBonus: Hand = {
      ...hand,
      concealed: [...hand.concealed],
      bonusTiles: [...hand.bonusTiles, tile],
    };
    // Draw a replacement
    const result = drawTile(actualWall, withBonus);
    return result;
  }

  newHand = { ...hand, concealed: [...hand.concealed, tile], drawnTile: tile };
  return { hand: newHand, tile, wallRemaining: actualWall };
}

export function discardTile(tile: Tile, hand: Hand): Hand {
  const concealed = hand.concealed.filter(t => t.key !== tile.key);
  const drawnTile = hand.drawnTile?.key === tile.key ? undefined : hand.drawnTile;
  return { ...hand, concealed, drawnTile };
}

export function claimDiscard(
  discard: Tile,
  meldType: MeldType,
  chosenTiles: Tile[],
  hand: Hand,
  claimedFrom: SeatPosition,
): Hand {
  const tilesForMeld = meldType === 'chow' || meldType === 'pong'
    ? chosenTiles.filter(t => t.key !== discard.key)
    : chosenTiles;

  const handAfterRemoval = removeTilesFromHand(hand, tilesForMeld);

  const meldTiles = meldType === 'pong'
    ? [discard, ...tilesForMeld] as [Tile, Tile, Tile]
    : meldType === 'kong'
    ? [discard, ...tilesForMeld] as [Tile, Tile, Tile, Tile]
    : [...chosenTiles] as [Tile, Tile, Tile];

  const meld: Meld = {
    type: meldType,
    tiles: meldTiles,
    isConcealed: false,
    claimedFrom,
  };

  return { ...handAfterRemoval, melds: [...handAfterRemoval.melds, meld] };
}

interface KongResult {
  hand: Hand;
  drawnTile: Tile;
  wallRemaining: Tile[];
}

export function declareKong(
  tiles: Tile[],
  hand: Hand,
  wall: Tile[],
  isConcealed: boolean,
): KongResult {
  let newHand: Hand;

  if (isConcealed) {
    const newHandAfterRemoval = removeTilesFromHand(hand, tiles);
    const meld: Meld = { type: 'kong', tiles: tiles as [Tile, Tile, Tile, Tile], isConcealed: true };
    newHand = { ...newHandAfterRemoval, melds: [...newHandAfterRemoval.melds, meld] };
  } else {
    // Adding 4th tile to existing pong
    const pongIdx = hand.melds.findIndex(m => m.type === 'pong' && m.tiles[0]!.id === tiles[0]!.id);
    if (pongIdx === -1) throw new Error('No matching pong to upgrade to kong');
    const newMelds = [...hand.melds];
    const pong = newMelds[pongIdx]!;
    newMelds[pongIdx] = { ...pong, type: 'kong', tiles: [...pong.tiles, ...tiles] as [Tile, Tile, Tile, Tile] };
    const handWithoutAddedTile = removeTilesFromHand(hand, tiles);
    newHand = { ...handWithoutAddedTile, melds: newMelds };
  }

  // Draw replacement tile from dead wall (simulate with wall end)
  const newWall = [...wall];
  const replacement = newWall.pop();
  if (!replacement) throw new Error('No replacement tile available');

  const drawResult = replacement.isBonus
    ? (() => {
        newHand = { ...newHand, bonusTiles: [...newHand.bonusTiles, replacement] };
        return drawTile(newWall, newHand);
      })()
    : { hand: { ...newHand, concealed: [...newHand.concealed, replacement], drawnTile: replacement }, tile: replacement, wallRemaining: newWall };

  return { hand: drawResult.hand, drawnTile: drawResult.tile, wallRemaining: drawResult.wallRemaining };
}
