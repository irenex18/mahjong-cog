import { buildDeck, shuffleDeck } from '@/lib/tiles/deck';
import { DEAD_WALL_SIZE, EAST_HAND_SIZE, HAND_SIZE, SEAT_ORDER } from '@/constants/rules';
import type { Hand, SeatPosition, Tile } from '@/lib/tiles/types';

interface DealResult {
  hands: Record<SeatPosition, Hand>;
  wall: Tile[];
  deadWall: Tile[];
}

function emptyHand(): Hand {
  return { concealed: [], melds: [], bonusTiles: [] };
}

/** Replace any bonus tiles in a hand, drawing from the wall tail */
function replaceBonusTiles(hand: Hand, wall: Tile[]): Hand {
  const updated = { ...hand, concealed: [...hand.concealed], bonusTiles: [...hand.bonusTiles] };
  let i = 0;
  while (i < updated.concealed.length) {
    const tile = updated.concealed[i];
    if (tile && tile.isBonus) {
      updated.bonusTiles.push(tile);
      updated.concealed.splice(i, 1);
      const replacement = wall.pop();
      if (replacement) {
        if (replacement.isBonus) {
          updated.bonusTiles.push(replacement);
        } else {
          updated.concealed.push(replacement);
        }
      }
    } else {
      i++;
    }
  }
  return updated;
}

export function dealInitialHands(seed?: string): DealResult {
  const deck = shuffleDeck(buildDeck(), seed);
  const wallTiles = [...deck];

  // Reserve dead wall from the end
  const deadWall = wallTiles.splice(wallTiles.length - DEAD_WALL_SIZE, DEAD_WALL_SIZE);

  const hands: Record<SeatPosition, Hand> = {
    east: emptyHand(),
    south: emptyHand(),
    west: emptyHand(),
    north: emptyHand(),
  };

  // Deal 13 tiles to each player, then 1 extra to East
  for (const seat of SEAT_ORDER) {
    const count = seat === 'east' ? EAST_HAND_SIZE : HAND_SIZE;
    for (let i = 0; i < count; i++) {
      const tile = wallTiles.shift();
      if (tile) hands[seat].concealed.push(tile);
    }
  }

  // Replace bonus tiles for all players
  for (const seat of SEAT_ORDER) {
    hands[seat] = replaceBonusTiles(hands[seat], wallTiles);
  }

  return { hands, wall: wallTiles, deadWall };
}
