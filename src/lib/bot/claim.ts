import { shantenForHand } from '@/lib/engine/shanten';
import { canWinWithTile } from '@/lib/engine/winCondition';
import { claimDiscard } from '@/lib/engine/turn';
import type { GameState } from '@/lib/engine/gameFlow';
import type { Hand, MeldOption, SeatPosition, Tile } from '@/lib/tiles/types';

interface ClaimDecision {
  shouldClaim: boolean;
  option?: MeldOption;
}

/** Evaluate whether claiming this tile improves the hand enough to be worth it */
export function evaluateClaim(
  discard: Tile,
  hand: Hand,
  options: MeldOption[],
  seat: SeatPosition,
  state: GameState,
): ClaimDecision {
  // Always win if we can
  const mahjongOption = options.find(o => o.type === 'mahjong');
  if (mahjongOption) return { shouldClaim: true, option: mahjongOption };

  const currentShanten = shantenForHand(hand);

  // Evaluate each claim option
  let bestOption: MeldOption | undefined;
  let bestImprovement = -Infinity;

  for (const option of options) {
    if (option.type === 'mahjong') continue;

    // Build the hand after the claim
    const claimedHand = claimDiscard(
      discard,
      option.type,
      option.type === 'chow' ? option.tiles : option.type === 'pong' ? option.tiles : option.tiles,
      hand,
      seat,
    );

    const newShanten = shantenForHand(claimedHand);
    const improvement = currentShanten - newShanten;

    // Chow: only claim if it significantly reduces shanten, and it doesn't cost concealment when near tenpai
    if (option.type === 'chow') {
      if (currentShanten <= 1 && hand.melds.length === 0) {
        // Near tenpai with concealed hand — don't break concealment for a chow
        continue;
      }
      if (improvement <= 0) continue;
    }

    // Pong/Kong: claim if it improves or keeps same shanten (opens up high-value patterns)
    if (option.type === 'pong' || option.type === 'kong') {
      if (improvement < 0) continue; // Would worsen the hand
    }

    if (improvement > bestImprovement) {
      bestImprovement = improvement;
      bestOption = option;
    }
  }

  if (!bestOption) return { shouldClaim: false };

  // Don't claim unless there's real improvement or we're already near tenpai
  if (bestImprovement <= 0 && currentShanten > 2) return { shouldClaim: false };

  return { shouldClaim: true, option: bestOption };
}
