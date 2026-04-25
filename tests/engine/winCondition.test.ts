import { isWinningHand, decomposeHand, canWinWithTile } from '@/lib/engine/winCondition';
import { getTiles, getTile } from '../fixtures/hands';
import type { Hand } from '@/lib/tiles/types';

function makeHand(tiles: ReturnType<typeof getTile>[]): Hand {
  return { concealed: tiles.slice(0, 13), melds: [], bonusTiles: [], drawnTile: tiles[13] };
}

describe('isWinningHand', () => {
  it('recognizes a standard 4-chow + pair win', () => {
    const tiles = [
      ...getTiles('1c', 1), ...getTiles('2c', 1), ...getTiles('3c', 1),
      ...getTiles('4c', 1), ...getTiles('5c', 1), ...getTiles('6c', 1),
      ...getTiles('7c', 1), ...getTiles('8c', 1), ...getTiles('9c', 1),
      ...getTiles('1b', 1), ...getTiles('2b', 1), ...getTiles('3b', 1),
      ...getTiles('1m', 2),
    ];
    expect(isWinningHand(makeHand(tiles))).toBe(true);
  });

  it('recognizes an all-pong win', () => {
    const tiles = [
      ...getTiles('1c', 3),
      ...getTiles('3b', 3),
      ...getTiles('5m', 3),
      ...getTiles('we', 3),
      ...getTiles('9c', 2),
    ];
    expect(isWinningHand(makeHand(tiles))).toBe(true);
  });

  it('rejects a non-winning hand', () => {
    const tiles = [
      ...getTiles('1c', 1), ...getTiles('3c', 1), ...getTiles('5c', 1),
      ...getTiles('7c', 1), ...getTiles('9c', 1), ...getTiles('1b', 1),
      ...getTiles('3b', 1), ...getTiles('5b', 1), ...getTiles('7b', 1),
      ...getTiles('9b', 1), ...getTiles('1m', 1), ...getTiles('3m', 1),
      ...getTiles('5m', 1), ...getTiles('7m', 1),
    ];
    expect(isWinningHand(makeHand(tiles))).toBe(false);
  });

  it('recognizes seven pairs', () => {
    const tiles = [
      ...getTiles('1c', 2), ...getTiles('3c', 2), ...getTiles('5c', 2),
      ...getTiles('7c', 2), ...getTiles('9c', 2), ...getTiles('1b', 2),
      ...getTiles('3b', 2),
    ];
    expect(isWinningHand(makeHand(tiles))).toBe(true);
  });

  it('recognizes thirteen orphans', () => {
    const tiles = [
      getTile('1c'), getTile('9c'),
      getTile('1b'), getTile('9b'),
      getTile('1m'), getTile('9m'),
      getTile('we'), getTile('ws'), getTile('ww'), getTile('wn'),
      getTile('dw'), getTile('dg'), getTile('dr'),
      getTile('1c'), // pair tile (14th)
    ];
    expect(isWinningHand(makeHand(tiles))).toBe(true);
  });
});

describe('decomposeHand', () => {
  it('returns at least one decomposition for a winning hand', () => {
    const tiles = [
      ...getTiles('1c', 1), ...getTiles('2c', 1), ...getTiles('3c', 1),
      ...getTiles('4c', 1), ...getTiles('5c', 1), ...getTiles('6c', 1),
      ...getTiles('7c', 1), ...getTiles('8c', 1), ...getTiles('9c', 1),
      ...getTiles('1b', 1), ...getTiles('2b', 1), ...getTiles('3b', 1),
      ...getTiles('1m', 2),
    ];
    const decompositions = decomposeHand(makeHand(tiles));
    expect(decompositions.length).toBeGreaterThan(0);
  });

  it('returns empty for a non-winning hand', () => {
    const tiles = [
      ...getTiles('1c', 1), ...getTiles('3c', 1), ...getTiles('5c', 1),
      ...getTiles('7c', 1), ...getTiles('9c', 1), ...getTiles('1b', 1),
      ...getTiles('3b', 1), ...getTiles('5b', 1), ...getTiles('7b', 1),
      ...getTiles('9b', 1), ...getTiles('1m', 1), ...getTiles('3m', 1),
      ...getTiles('5m', 1), ...getTiles('7m', 1),
    ];
    expect(decomposeHand(makeHand(tiles))).toHaveLength(0);
  });
});

describe('canWinWithTile', () => {
  it('returns true when the incoming tile completes a tenpai hand', () => {
    const hand: Hand = {
      concealed: [
        ...getTiles('1c', 1), ...getTiles('2c', 1), ...getTiles('3c', 1),
        ...getTiles('4c', 1), ...getTiles('5c', 1), ...getTiles('6c', 1),
        ...getTiles('7c', 1), ...getTiles('8c', 1), ...getTiles('9c', 1),
        ...getTiles('1b', 1), ...getTiles('2b', 1), ...getTiles('3b', 1),
        ...getTiles('1m', 1),
      ],
      melds: [],
      bonusTiles: [],
    };
    const winTile = getTile('1m');
    expect(canWinWithTile(winTile, hand)).toBe(true);
  });

  it('returns false when the tile does not complete the hand', () => {
    const hand: Hand = {
      concealed: [
        ...getTiles('1c', 1), ...getTiles('2c', 1), ...getTiles('3c', 1),
        ...getTiles('1m', 1), ...getTiles('1m', 2),
        ...getTiles('5c', 1), ...getTiles('6c', 1), ...getTiles('7c', 1),
        ...getTiles('2b', 1), ...getTiles('3b', 1), ...getTiles('4b', 1),
        ...getTiles('we', 1), ...getTiles('ws', 1),
      ],
      melds: [],
      bonusTiles: [],
    };
    const wrongTile = getTile('9m');
    expect(canWinWithTile(wrongTile, hand)).toBe(false);
  });
});
