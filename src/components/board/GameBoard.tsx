'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PlayerSeat from './PlayerSeat';
import CenterPile from './CenterPile';
import ActionBar from '@/components/ui/ActionBar';
import ScorePanel from '@/components/ui/ScorePanel';
import { useGameStore, selectIsPlayerTurn, selectCanClaim } from '@/store/gameStore';
import { useSettingsStore } from '@/store/settingsStore';
import { botDelay } from '@/lib/bot/botStrategy';
import type { Tile } from '@/lib/tiles/types';

export default function GameBoard() {
  const { game, drawTileAction, discardTileAction, claimTileAction, skipClaimAction, advanceBotTurn } = useGameStore();
  const { botSpeed } = useSettingsStore();
  const [selectedTileKey, setSelectedTileKey] = useState<string | undefined>();

  const isPlayerTurn = selectIsPlayerTurn(game);
  const canClaim = selectCanClaim(game);

  // Auto-advance bot turns
  useEffect(() => {
    if (!game || game.phase === 'scoring' || game.phase === 'ended') return;
    if (game.activeSeat === game.humanSeat) return;

    const delay = botDelay(botSpeed);
    const timer = setTimeout(() => {
      advanceBotTurn();
    }, delay);

    return () => clearTimeout(timer);
  }, [game?.activeSeat, game?.phase, game?.turnNumber, botSpeed, advanceBotTurn, game]);

  // Auto-draw for human player's turn
  useEffect(() => {
    if (!game || game.phase !== 'playing') return;
    if (game.activeSeat !== game.humanSeat) return;
    const humanHand = game.players[game.humanSeat].hand;
    // If human has no drawn tile yet, auto-draw
    if (!humanHand.drawnTile && humanHand.concealed.length < 14) {
      drawTileAction();
    }
  }, [game?.activeSeat, game?.phase, drawTileAction, game]);

  const handleTileClick = useCallback((tile: Tile) => {
    if (!isPlayerTurn) return;
    const humanHand = game?.players[game.humanSeat].hand;
    if (!humanHand?.drawnTile) return; // Need to draw first

    if (selectedTileKey === tile.key) {
      // Second click: discard
      discardTileAction(tile);
      setSelectedTileKey(undefined);
    } else {
      setSelectedTileKey(tile.key);
    }
  }, [isPlayerTurn, selectedTileKey, discardTileAction, game]);

  if (!game) return null;

  const { players, humanSeat, lastDiscard, wall, roundWind, phase, winner } = game;

  const seatPositions = {
    [humanSeat]: 'bottom',
    [nextSeat(humanSeat)]: 'right',
    [nextSeat(nextSeat(humanSeat))]: 'top',
    [nextSeat(nextSeat(nextSeat(humanSeat)))]: 'left',
  } as Record<string, 'bottom' | 'top' | 'left' | 'right'>;

  return (
    <div
      className="relative w-full h-full min-h-screen flex flex-col"
      style={{ background: 'var(--board-bg)' }}
    >
      {/* Top player */}
      <div className="flex justify-center pt-4 px-4">
        {Object.entries(seatPositions)
          .filter(([, pos]) => pos === 'top')
          .map(([seat]) => (
            <PlayerSeat
              key={seat}
              player={players[seat as keyof typeof players]}
              isHuman={false}
              isActive={game.activeSeat === seat}
              position="top"
            />
          ))}
      </div>

      {/* Middle row: left | center | right */}
      <div className="flex flex-1 items-center justify-between px-4 gap-4 min-h-64">
        {/* Left player */}
        <div className="flex-shrink-0">
          {Object.entries(seatPositions)
            .filter(([, pos]) => pos === 'left')
            .map(([seat]) => (
              <PlayerSeat
                key={seat}
                player={players[seat as keyof typeof players]}
                isHuman={false}
                isActive={game.activeSeat === seat}
                position="left"
              />
            ))}
        </div>

        {/* Center */}
        <div className="flex-1 flex items-center justify-center">
          <CenterPile
            wallCount={wall.length}
            roundWind={roundWind}
            lastDiscard={lastDiscard}
          />
        </div>

        {/* Right player */}
        <div className="flex-shrink-0">
          {Object.entries(seatPositions)
            .filter(([, pos]) => pos === 'right')
            .map(([seat]) => (
              <PlayerSeat
                key={seat}
                player={players[seat as keyof typeof players]}
                isHuman={false}
                isActive={game.activeSeat === seat}
                position="right"
              />
            ))}
        </div>
      </div>

      {/* Bottom: human player */}
      <div className="flex flex-col items-center pb-4 px-4 gap-3">
        <PlayerSeat
          player={players[humanSeat]}
          isHuman={true}
          isActive={game.activeSeat === humanSeat}
          selectedTileKey={selectedTileKey}
          onTileClick={handleTileClick}
          position="bottom"
        />

        {/* Instruction hint */}
        {isPlayerTurn && (
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {selectedTileKey ? 'Click again to discard · or select a different tile' : 'Select a tile to discard'}
          </p>
        )}
      </div>

      {/* Action bar for claims */}
      <AnimatePresence>
        {canClaim && (
          <ActionBar
            claimOptions={canClaim.options}
            onClaim={(meldType, tiles) => {
              claimTileAction(meldType as any, tiles);
              setSelectedTileKey(undefined);
            }}
            onSkip={() => {
              skipClaimAction();
            }}
          />
        )}
      </AnimatePresence>

      {/* Score panel on win */}
      <AnimatePresence>
        {phase === 'scoring' && winner && (
          <ScorePanel
            game={game}
            onNewGame={() => useGameStore.getState().startNewGame()}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function nextSeat(seat: string): string {
  const order = ['east', 'south', 'west', 'north'];
  const idx = order.indexOf(seat);
  return order[(idx + 1) % 4]!;
}
