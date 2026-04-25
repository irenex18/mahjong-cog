'use client';
import { create } from 'zustand';
import { dealInitialHands } from '@/lib/engine/deal';
import { drawTile, discardTile, claimDiscard } from '@/lib/engine/turn';
import { buildClaimWindow, nextSeat, isExhaustiveDraw } from '@/lib/engine/gameFlow';
import { getClaimOptions } from '@/lib/engine/melds';
import { canWinWithTile } from '@/lib/engine/winCondition';
import { scoreHand } from '@/lib/engine/scoring/calculator';
import { botChooseDiscard, botDecideClaim } from '@/lib/bot/botStrategy';
import { SEAT_ORDER } from '@/constants/rules';
import type { SeatPosition, Tile, MeldType, Hand } from '@/lib/tiles/types';
import type { ClaimWindowState, GameAction, GameStateData, PlayerState } from './types';

interface GameStore {
  game: GameStateData | null;
  initGame: (humanSeat: SeatPosition, seed?: string) => void;
  drawTileAction: () => void;
  discardTileAction: (tile: Tile) => void;
  claimTileAction: (meldType: MeldType | 'mahjong', tiles: Tile[]) => void;
  skipClaimAction: () => void;
  advanceBotTurn: () => void;
  startNewGame: (humanSeat?: SeatPosition) => void;
}

function makeEmptyPlayers(humanSeat: SeatPosition, dealerSeat: SeatPosition, hands: Record<SeatPosition, Hand>): Record<SeatPosition, PlayerState> {
  const players: Record<SeatPosition, PlayerState> = {} as Record<SeatPosition, PlayerState>;
  for (const seat of SEAT_ORDER) {
    players[seat] = {
      seat,
      hand: hands[seat],
      score: 0,
      isBot: seat !== humanSeat,
      isDealer: seat === dealerSeat,
      discardPond: [],
    };
  }
  return players;
}

function recordAction(state: GameStateData, action: Omit<GameAction, 'timestamp'>): GameStateData {
  return {
    ...state,
    history: [...state.history, { ...action, timestamp: Date.now() }],
  };
}

export const useGameStore = create<GameStore>((set, get) => ({
  game: null,

  initGame: (humanSeat, seed) => {
    const gameSeed = seed ?? String(Date.now());
    const { hands, wall, deadWall } = dealInitialHands(gameSeed);
    const dealerSeat: SeatPosition = 'east';

    set({
      game: {
        phase: 'playing',
        roundWind: 'east',
        dealerSeat,
        activeSeat: dealerSeat,
        humanSeat,
        players: makeEmptyPlayers(humanSeat, dealerSeat, hands),
        wall,
        deadWall,
        history: [],
        seed: gameSeed,
        roundNumber: 1,
        turnNumber: 1,
      },
    });
  },

  drawTileAction: () => {
    const { game } = get();
    if (!game || game.phase !== 'playing') return;

    const { activeSeat, wall } = game;
    if (game.activeSeat !== game.humanSeat) return; // Only human draws manually

    const player = game.players[activeSeat];
    const result = drawTile(wall, player.hand);

    set({
      game: recordAction(
        {
          ...game,
          wall: result.wallRemaining,
          players: {
            ...game.players,
            [activeSeat]: { ...player, hand: result.hand },
          },
        },
        { type: 'draw', seat: activeSeat, tile: result.tile },
      ),
    });
  },

  discardTileAction: (tile) => {
    const { game } = get();
    if (!game || game.phase !== 'playing') return;
    if (game.activeSeat !== game.humanSeat) return;

    const { activeSeat } = game;
    const player = game.players[activeSeat];
    const newHand = discardTile(tile, player.hand);

    // Build claim window
    const claimWindow = buildClaimWindowForState(game, activeSeat, tile);

    const newGame: GameStateData = recordAction(
      {
        ...game,
        phase: claimWindow.availableClaims.length > 0 ? 'claiming' : 'playing',
        players: {
          ...game.players,
          [activeSeat]: { ...player, hand: newHand, discardPond: [...player.discardPond, tile] },
        },
        lastDiscard: tile,
        lastDiscardBy: activeSeat,
        claimWindow: claimWindow.availableClaims.length > 0 ? {
          discard: tile,
          discardedBy: activeSeat,
          availableClaims: claimWindow.availableClaims,
          pendingSkips: [],
          expiresAt: Date.now() + 3000,
        } : undefined,
        activeSeat: claimWindow.availableClaims.length > 0 ? activeSeat : nextSeat(activeSeat),
        turnNumber: game.turnNumber + 1,
      },
      { type: 'discard', seat: activeSeat, tile },
    );

    set({ game: newGame });
  },

  claimTileAction: (meldType, tiles) => {
    const { game } = get();
    if (!game || game.phase !== 'claiming' || !game.claimWindow) return;

    const { humanSeat, claimWindow } = game;
    const player = game.players[humanSeat];

    if (meldType === 'mahjong') {
      // Handle win
      const winTile = claimWindow.discard;
      const handWithWin: Hand = { ...player.hand, drawnTile: winTile };
      set({
        game: recordAction(
          {
            ...game,
            phase: 'scoring',
            winner: humanSeat,
            winTile,
            isSelfDraw: false,
            claimWindow: undefined,
          },
          { type: 'win', seat: humanSeat, tile: winTile },
        ),
      });
      return;
    }

    const newHand = claimDiscard(
      claimWindow.discard,
      meldType as MeldType,
      tiles,
      player.hand,
      claimWindow.discardedBy,
    );

    set({
      game: recordAction(
        {
          ...game,
          phase: 'playing',
          claimWindow: undefined,
          activeSeat: humanSeat,
          players: {
            ...game.players,
            [humanSeat]: { ...player, hand: newHand },
          },
        },
        { type: 'claim', seat: humanSeat, meldType, meldTiles: tiles },
      ),
    });
  },

  skipClaimAction: () => {
    const { game } = get();
    if (!game || game.phase !== 'claiming' || !game.claimWindow) return;

    const { humanSeat, claimWindow } = game;
    const newSkips = [...claimWindow.pendingSkips, humanSeat];

    // Check if all claimable players have skipped
    const allSkipped = claimWindow.availableClaims.every(
      c => newSkips.includes(c.seat),
    );

    if (allSkipped) {
      set({
        game: {
          ...game,
          phase: 'playing',
          claimWindow: undefined,
          activeSeat: nextSeat(claimWindow.discardedBy),
        },
      });
    } else {
      set({
        game: {
          ...game,
          claimWindow: { ...claimWindow, pendingSkips: newSkips },
        },
      });
    }
  },

  advanceBotTurn: () => {
    const { game } = get();
    if (!game) return;

    const { activeSeat, humanSeat, phase } = game;
    if (activeSeat === humanSeat) return;

    if (phase === 'playing') {
      // Bot's turn to draw and discard
      const player = game.players[activeSeat];
      const drawResult = drawTile(game.wall, player.hand);
      const handAfterDraw = drawResult.hand;
      const wallAfterDraw = drawResult.wallRemaining;

      if (isExhaustiveDraw({ ...game, wall: wallAfterDraw })) {
        set({ game: { ...game, phase: 'ended', wall: wallAfterDraw } });
        return;
      }

      // Check self-draw win
      if (canWinWithTile(drawResult.tile, { ...handAfterDraw, drawnTile: undefined })) {
        const winHand: Hand = handAfterDraw;
        set({
          game: recordAction(
            {
              ...game,
              phase: 'scoring',
              winner: activeSeat,
              winTile: drawResult.tile,
              isSelfDraw: true,
              wall: wallAfterDraw,
              players: {
                ...game.players,
                [activeSeat]: { ...player, hand: winHand },
              },
            },
            { type: 'win', seat: activeSeat, tile: drawResult.tile },
          ),
        });
        return;
      }

      // Bot chooses discard
      const botState = { ...game, wall: wallAfterDraw, players: { ...game.players, [activeSeat]: { ...player, hand: handAfterDraw } } };
      const tileToDiscard = botChooseDiscard(activeSeat, botState);
      const handAfterDiscard = discardTile(tileToDiscard, handAfterDraw);

      // Build claim window for other players
      const afterDiscardGame = { ...botState, players: { ...botState.players, [activeSeat]: { ...player, hand: handAfterDiscard, discardPond: [...player.discardPond, tileToDiscard] } } };
      const claimWindowData = buildClaimWindowForState(afterDiscardGame, activeSeat, tileToDiscard);

      const newGame: GameStateData = recordAction(
        {
          ...afterDiscardGame,
          phase: claimWindowData.availableClaims.length > 0 ? 'claiming' : 'playing',
          lastDiscard: tileToDiscard,
          lastDiscardBy: activeSeat,
          claimWindow: claimWindowData.availableClaims.length > 0 ? {
            discard: tileToDiscard,
            discardedBy: activeSeat,
            availableClaims: claimWindowData.availableClaims,
            pendingSkips: [],
            expiresAt: Date.now() + 3000,
          } : undefined,
          activeSeat: claimWindowData.availableClaims.length > 0 ? activeSeat : nextSeat(activeSeat),
          turnNumber: game.turnNumber + 1,
        },
        { type: 'discard', seat: activeSeat, tile: tileToDiscard },
      );

      set({ game: newGame });
    } else if (phase === 'claiming' && game.claimWindow) {
      // Bot decides whether to claim
      const { claimWindow } = game;
      const isHumanClaim = claimWindow.availableClaims.some(c => c.seat === humanSeat);

      // Process bot claims in priority order (skip human seat for now)
      const botClaims = claimWindow.availableClaims.filter(
        c => c.seat !== humanSeat && !claimWindow.pendingSkips.includes(c.seat),
      );

      if (botClaims.length === 0) return;

      const firstBot = botClaims[0]!;
      const botPlayer = game.players[firstBot.seat];
      const decision = botDecideClaim(firstBot.seat, claimWindow.discard, firstBot.options, game);

      if (decision.type === 'skip') {
        const newSkips = [...claimWindow.pendingSkips, firstBot.seat];
        const allSkipped = [...claimWindow.availableClaims].every(
          c => newSkips.includes(c.seat) || c.seat === humanSeat,
        );

        if (allSkipped && !isHumanClaim) {
          set({
            game: {
              ...game,
              phase: 'playing',
              claimWindow: undefined,
              activeSeat: nextSeat(claimWindow.discardedBy),
            },
          });
        } else {
          set({
            game: { ...game, claimWindow: { ...claimWindow, pendingSkips: newSkips } },
          });
        }
      } else if (decision.type === 'claim') {
        if (decision.meldType === 'mahjong') {
          set({
            game: recordAction(
              {
                ...game,
                phase: 'scoring',
                winner: firstBot.seat,
                winTile: claimWindow.discard,
                isSelfDraw: false,
                claimWindow: undefined,
              },
              { type: 'win', seat: firstBot.seat, tile: claimWindow.discard },
            ),
          });
          return;
        }

        const newHand = claimDiscard(
          claimWindow.discard,
          decision.meldType as MeldType,
          decision.tiles!,
          botPlayer.hand,
          claimWindow.discardedBy,
        );

        set({
          game: recordAction(
            {
              ...game,
              phase: 'playing',
              claimWindow: undefined,
              activeSeat: firstBot.seat,
              players: {
                ...game.players,
                [firstBot.seat]: { ...botPlayer, hand: newHand },
              },
            },
            { type: 'claim', seat: firstBot.seat, meldType: decision.meldType, meldTiles: decision.tiles },
          ),
        });
      }
    }
  },

  startNewGame: (humanSeat) => {
    const { game } = get();
    const seat = humanSeat ?? game?.humanSeat ?? 'east';
    get().initGame(seat);
  },
}));

/** Helpers */
function buildClaimWindowForState(
  game: GameStateData,
  discardedBy: SeatPosition,
  discard: Tile,
): { availableClaims: { seat: SeatPosition; options: any[] }[] } {
  const claims: { seat: SeatPosition; options: any[] }[] = [];
  for (const seat of SEAT_ORDER) {
    if (seat === discardedBy) continue;
    const { hand } = game.players[seat];
    const canChow = nextSeat(discardedBy) === seat;
    const meldOptions = getClaimOptions(discard, hand, canChow);
    const canWin = canWinWithTile(discard, hand);
    const options = [...meldOptions, ...(canWin ? [{ type: 'mahjong' as const }] : [])];
    if (options.length > 0) claims.push({ seat, options });
  }
  return { availableClaims: claims };
}

/** Selectors */
export function selectHumanHand(game: GameStateData | null) {
  if (!game) return null;
  return game.players[game.humanSeat].hand;
}

export function selectIsPlayerTurn(game: GameStateData | null) {
  if (!game) return false;
  return game.activeSeat === game.humanSeat && game.phase === 'playing';
}

export function selectCanClaim(game: GameStateData | null) {
  if (!game || game.phase !== 'claiming' || !game.claimWindow) return null;
  const humanClaim = game.claimWindow.availableClaims.find(c => c.seat === game.humanSeat);
  return humanClaim ?? null;
}
