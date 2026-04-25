import { buildDeck, shuffleDeck } from '@/lib/tiles/deck';
import { BASE_TILE_IDS, BONUS_TILE_IDS } from '@/constants/tiles';

describe('buildDeck', () => {
  it('produces exactly 144 tiles', () => {
    expect(buildDeck()).toHaveLength(144);
  });

  it('has exactly 4 copies of each non-bonus tile', () => {
    const deck = buildDeck();
    for (const id of BASE_TILE_IDS) {
      expect(deck.filter(t => t.id === id)).toHaveLength(4);
    }
  });

  it('has exactly 1 copy of each bonus tile', () => {
    const deck = buildDeck();
    for (const id of BONUS_TILE_IDS) {
      expect(deck.filter(t => t.id === id)).toHaveLength(1);
    }
  });

  it('gives every tile a unique key', () => {
    const deck = buildDeck();
    const keys = new Set(deck.map(t => t.key));
    expect(keys.size).toBe(144);
  });
});

describe('shuffleDeck', () => {
  it('preserves tile count', () => {
    const deck = buildDeck();
    expect(shuffleDeck(deck)).toHaveLength(144);
  });

  it('produces same order for same seed', () => {
    const deck = buildDeck();
    const a = shuffleDeck(deck, 'test-seed');
    const b = shuffleDeck(deck, 'test-seed');
    expect(a.map(t => t.key)).toEqual(b.map(t => t.key));
  });

  it('produces different orders for different seeds', () => {
    const deck = buildDeck();
    const a = shuffleDeck(deck, 'seed-a');
    const b = shuffleDeck(deck, 'seed-b');
    expect(a.map(t => t.key)).not.toEqual(b.map(t => t.key));
  });
});
