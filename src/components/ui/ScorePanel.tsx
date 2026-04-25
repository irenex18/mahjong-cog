'use client';
import { motion } from 'framer-motion';
import { scoreHand } from '@/lib/engine/scoring/calculator';
import type { GameStateData } from '@/store/types';

interface ScorePanelProps {
  game: GameStateData;
  onNewGame: () => void;
}

export default function ScorePanel({ game, onNewGame }: ScorePanelProps) {
  const { winner, winTile, isSelfDraw, roundWind, players, humanSeat } = game;
  if (!winner || !winTile) return null;

  const winnerPlayer = players[winner];
  const ctx = {
    winTile,
    isSelfDraw: isSelfDraw ?? false,
    isLastTileOfWall: game.wall.length === 0,
    isKongWin: false,
    isRobbingKong: false,
    isLastTileInGame: false,
    roundWind,
    seatWind: winner,
    discardedBy: game.lastDiscardBy,
  };

  const result = scoreHand(winnerPlayer.hand, ctx);
  const isHumanWin = winner === humanSeat;

  return (
    <motion.div
      className="fixed inset-0 flex items-end justify-center pb-8"
      style={{ background: 'rgba(0,0,0,0.7)', zIndex: 100 }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="w-full max-w-md mx-4 rounded-2xl overflow-hidden shadow-2xl"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28, delay: 0.1 }}
      >
        {/* Header */}
        <div
          className="px-6 py-4 text-center"
          style={{ background: isHumanWin ? 'var(--accent)' : 'var(--surface-raised)' }}
        >
          <p className="text-xs uppercase tracking-widest mb-1" style={{ color: 'rgba(255,255,255,0.7)' }}>
            {isHumanWin ? '🎉 You won!' : `${winner} seat wins`}
          </p>
          <p className="text-4xl font-bold text-white">{result.totalFan} <span className="text-lg font-normal">fan</span></p>
          <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.7)' }}>
            {isSelfDraw ? 'Self-draw' : `Won off ${game.lastDiscardBy}'s discard`}
          </p>
        </div>

        {/* Patterns list */}
        <div className="px-6 py-4 max-h-64 overflow-y-auto">
          {result.patterns.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }} className="text-sm text-center">No patterns detected</p>
          ) : (
            <ul className="space-y-1.5">
              {result.patterns.map((p, i) => (
                <motion.li
                  key={p.id}
                  className="flex justify-between items-center text-sm"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <span style={{ color: 'var(--text-primary)' }}>{p.id}</span>
                  <span
                    className="font-mono font-bold text-xs px-1.5 py-0.5 rounded"
                    style={{ background: 'var(--accent)', color: 'white' }}
                  >
                    +{p.fan}
                  </span>
                </motion.li>
              ))}
            </ul>
          )}
        </div>

        {/* Point transfers */}
        {result.pointTransfers.length > 0 && (
          <div className="px-6 pb-4 space-y-1">
            <p className="text-xs uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>Point transfers</p>
            {result.pointTransfers.map((t, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span style={{ color: 'var(--text-secondary)' }}>{t.from} → {t.to}</span>
                <span style={{ color: 'var(--success)' }}>+{t.amount}</span>
              </div>
            ))}
          </div>
        )}

        {/* New game button */}
        <div className="px-6 pb-5">
          <motion.button
            className="w-full py-3 rounded-xl font-bold text-white"
            style={{ background: 'var(--accent)' }}
            onClick={onNewGame}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            New Game
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
