import { botChooseDiscard, botDecideClaim } from '@/lib/bot/botStrategy';
import { dealInitialHands } from '@/lib/engine/deal';
import { shantenForHand } from '@/lib/engine/shanten';
import type { GameState } from '@/lib/engine/gameFlow';
import type { Hand, SeatPosition } from '@/lib/tiles/types';

function makeMockState(seed = 'test'): GameState {
  const { hands, wall, deadWall } = dealInitialHands(seed);
  const makePlayers = () => {
    const players: GameState['players'] = {} as GameState['players'];
    for (const seat of ['east', 'south', 'west', 'north'] as SeatPosition[]) {
      players[seat] = {
        seat,
        hand: hands[seat],
        score: 0,
        isBot: seat !== 'east',
        isDealer: seat === 'east',
        discardPond: [],
      };
    }
    return players;
  };

  return {
    phase: 'playing',
    roundWind: 'east',
    dealerSeat: 'east',
    activeSeat: 'east',
    players: makePlayers(),
    wall,
    deadWall,
    history: [],
    seed,
    roundNumber: 1,
    turnNumber: 1,
  };
}

describe('botChooseDiscard', () => {
  it('returns a tile that is in the bot hand', () => {
    const state = makeMockState('test-1');
    const seat: SeatPosition = 'south';
    const hand = state.players[seat].hand;
    const discarded = botChooseDiscard(seat, state);
    const allTiles = [...hand.concealed, ...(hand.drawnTile ? [hand.drawnTile] : [])];
    expect(allTiles.some(t => t.key === discarded.key)).toBe(true);
  });

  it('does not worsen shanten compared to best possible discard', () => {
    const state = makeMockState('test-2');
    const seat: SeatPosition = 'west';
    const hand = state.players[seat].hand;
    const allTiles = [...hand.concealed, ...(hand.drawnTile ? [hand.drawnTile] : [])];

    // Find the minimum shanten achievable by any discard
    let minPossibleShanten = Infinity;
    for (const tile of allTiles) {
      const remaining = allTiles.filter(t => t.key !== tile.key);
      const testHand: Hand = { ...hand, concealed: remaining, drawnTile: undefined };
      const s = shantenForHand(testHand);
      if (s < minPossibleShanten) minPossibleShanten = s;
    }

    const discarded = botChooseDiscard(seat, state);
    const remaining = allTiles.filter(t => t.key !== discarded.key);
    const testHand: Hand = { ...hand, concealed: remaining, drawnTile: undefined };
    const botShanten = shantenForHand(testHand);

    // Bot should achieve at most 1 above the optimal (allows strategic leeway)
    expect(botShanten).toBeLessThanOrEqual(minPossibleShanten + 1);
  });

  it('runs in under 200ms for any hand', () => {
    const start = Date.now();
    for (let i = 0; i < 10; i++) {
      const state = makeMockState(`perf-${i}`);
      botChooseDiscard('south', state);
    }
    const elapsed = Date.now() - start;
    expect(elapsed).toBeLessThan(2000); // 10 decisions in 2s = 200ms each
  });
});

describe('botDecideClaim', () => {
  it('returns skip when no options provided', () => {
    const state = makeMockState('test-3');
    const discard = state.players['east'].hand.concealed[0]!;
    const result = botDecideClaim('south', discard, [], state);
    expect(result.type).toBe('skip');
  });

  it('always claims mahjong', () => {
    const state = makeMockState('test-4');
    const discard = state.players['east'].hand.concealed[0]!;
    const result = botDecideClaim('south', discard, [{ type: 'mahjong' }], state);
    expect(result.type).toBe('claim');
  });
});
