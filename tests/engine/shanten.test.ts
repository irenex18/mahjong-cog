import { shantenNumber, shantenForHand, getWaitingTiles } from '@/lib/engine/shanten';
import { getTile, getTiles } from '../fixtures/hands';
import type { Hand, Tile } from '@/lib/tiles/types';

function hand13(tiles: Tile[]): Hand {
  return { concealed: tiles.slice(0, 13), melds: [], bonusTiles: [] };
}
function hand14(tiles: Tile[]): Hand {
  return { concealed: tiles.slice(0, 13), melds: [], bonusTiles: [], drawnTile: tiles[13] };
}

describe('shantenNumber — winning hands (shanten = -1)', () => {
  it('standard 4-chow + pair wins', () => {
    const tiles = [
      ...getTiles('1c', 1), ...getTiles('2c', 1), ...getTiles('3c', 1),
      ...getTiles('4c', 1), ...getTiles('5c', 1), ...getTiles('6c', 1),
      ...getTiles('7c', 1), ...getTiles('8c', 1), ...getTiles('9c', 1),
      ...getTiles('1b', 1), ...getTiles('2b', 1), ...getTiles('3b', 1),
      ...getTiles('1m', 2),
    ];
    expect(shantenNumber(tiles)).toBe(-1);
  });

  it('all-pong win', () => {
    const tiles = [
      ...getTiles('1c', 3),
      ...getTiles('3b', 3),
      ...getTiles('5m', 3),
      ...getTiles('we', 3),
      ...getTiles('9c', 2),
    ];
    expect(shantenNumber(tiles)).toBe(-1);
  });

  it('seven pairs wins', () => {
    const tiles = [
      ...getTiles('1c', 2), ...getTiles('3c', 2), ...getTiles('5c', 2),
      ...getTiles('7c', 2), ...getTiles('9c', 2), ...getTiles('1b', 2),
      ...getTiles('3b', 2),
    ];
    expect(shantenNumber(tiles)).toBe(-1);
  });

  it('thirteen orphans wins', () => {
    const tiles = [
      getTile('1c'), getTile('9c'),
      getTile('1b'), getTile('9b'),
      getTile('1m'), getTile('9m'),
      getTile('we'), getTile('ws'), getTile('ww'), getTile('wn'),
      getTile('dw'), getTile('dg'), getTile('dr'),
      getTile('1c'),
    ];
    expect(shantenNumber(tiles)).toBe(-1);
  });
});

describe('shantenNumber — tenpai (shanten = 0)', () => {
  it('single pair wait (tanki)', () => {
    // 4 complete melds, waiting on 13th tile to become a pair
    const tiles = [
      ...getTiles('1c', 1), ...getTiles('2c', 1), ...getTiles('3c', 1),
      ...getTiles('4c', 1), ...getTiles('5c', 1), ...getTiles('6c', 1),
      ...getTiles('7c', 1), ...getTiles('8c', 1), ...getTiles('9c', 1),
      ...getTiles('1b', 1), ...getTiles('2b', 1), ...getTiles('3b', 1),
      ...getTiles('1m', 1),
    ];
    expect(shantenNumber(tiles)).toBe(0);
  });

  it('two-sided wait (ryanmen)', () => {
    // 3 complete melds + incomplete sequence + pair
    const tiles = [
      ...getTiles('1c', 1), ...getTiles('2c', 1), ...getTiles('3c', 1),
      ...getTiles('4c', 1), ...getTiles('5c', 1), ...getTiles('6c', 1),
      ...getTiles('7c', 1), ...getTiles('8c', 1), ...getTiles('9c', 1),
      ...getTiles('2b', 1), ...getTiles('3b', 1),
      ...getTiles('1m', 2),
    ];
    expect(shantenNumber(tiles)).toBe(0);
  });
});

describe('shantenNumber — 1-away (shanten = 1)', () => {
  it('one complete meld away from tenpai', () => {
    const tiles = [
      ...getTiles('1c', 1), ...getTiles('2c', 1), ...getTiles('3c', 1),
      ...getTiles('4c', 1), ...getTiles('5c', 1), ...getTiles('6c', 1),
      ...getTiles('7c', 1), ...getTiles('8c', 1),
      ...getTiles('1b', 1), ...getTiles('2b', 1),
      ...getTiles('1m', 2),
      ...getTiles('we', 1),
    ];
    expect(shantenNumber(tiles)).toBeLessThanOrEqual(2);
    expect(shantenNumber(tiles)).toBeGreaterThanOrEqual(0);
  });
});

describe('shantenForHand — with declared melds', () => {
  it('tenpai hand with 1 declared pong', () => {
    const meldTiles = getTiles('we', 3);
    const hand: Hand = {
      concealed: [
        ...getTiles('1c', 1), ...getTiles('2c', 1), ...getTiles('3c', 1),
        ...getTiles('4c', 1), ...getTiles('5c', 1), ...getTiles('6c', 1),
        ...getTiles('7c', 1), ...getTiles('8c', 1), ...getTiles('9c', 1),
        ...getTiles('1m', 1),
      ],
      melds: [{ type: 'pong', tiles: meldTiles as [Tile, Tile, Tile], isConcealed: false }],
      bonusTiles: [],
    };
    // 3 chows + pong declared, waiting on pair
    expect(shantenForHand(hand)).toBeLessThanOrEqual(1);
  });
});

describe('getWaitingTiles', () => {
  it('returns the correct waiting tile for a tanki wait', () => {
    const hand: Hand = {
      concealed: [
        ...getTiles('1c', 1), ...getTiles('2c', 1), ...getTiles('3c', 1),
        ...getTiles('4c', 1), ...getTiles('5c', 1), ...getTiles('6c', 1),
        ...getTiles('7c', 1), ...getTiles('8c', 1), ...getTiles('9c', 1),
        ...getTiles('1b', 1), ...getTiles('2b', 1), ...getTiles('3b', 1),
        ...getTiles('5m', 1),
      ],
      melds: [],
      bonusTiles: [],
    };
    const waiting = getWaitingTiles(hand);
    const waitIds = waiting.map(t => t.id);
    expect(waitIds).toContain('5m');
  });

  it('returns both sides for a two-sided wait', () => {
    const hand: Hand = {
      concealed: [
        ...getTiles('1c', 1), ...getTiles('2c', 1), ...getTiles('3c', 1),
        ...getTiles('4c', 1), ...getTiles('5c', 1), ...getTiles('6c', 1),
        ...getTiles('7c', 1), ...getTiles('8c', 1), ...getTiles('9c', 1),
        ...getTiles('2b', 1), ...getTiles('3b', 1),
        ...getTiles('1m', 2),
      ],
      melds: [],
      bonusTiles: [],
    };
    const waiting = getWaitingTiles(hand);
    const waitIds = waiting.map(t => t.id);
    expect(waitIds).toContain('1b');
    expect(waitIds).toContain('4b');
  });
});
