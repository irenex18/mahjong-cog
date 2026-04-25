'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { useSettingsStore } from '@/store/settingsStore';
import type { SeatPosition } from '@/lib/tiles/types';

const SEAT_INFO: { seat: SeatPosition; label: string; wind: string; desc: string }[] = [
  { seat: 'east', label: 'East', wind: '🀀', desc: 'Dealer · goes first' },
  { seat: 'south', label: 'South', wind: '🀁', desc: 'Second player' },
  { seat: 'west', label: 'West', wind: '🀂', desc: 'Third player' },
  { seat: 'north', label: 'North', wind: '🀃', desc: 'Fourth player' },
];

export default function NewGameModal({ onStart }: { onStart?: () => void }) {
  const [selectedSeat, setSelectedSeat] = useState<SeatPosition>('east');
  const { initGame } = useGameStore();
  const { botSpeed, setBotSpeed, theme, setTheme } = useSettingsStore();

  const handleStart = () => {
    initGame(selectedSeat);
    onStart?.();
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.85)', zIndex: 200 }}
    >
      <motion.div
        className="w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 text-center">
          <span className="text-4xl">🀄</span>
          <h1 className="text-xl font-bold mt-2" style={{ color: 'var(--text-primary)' }}>
            Chinese Official Mahjong
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Play against 3 bots
          </p>
        </div>

        {/* Seat selection */}
        <div className="px-6 pb-4">
          <p className="text-xs uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
            Choose your seat
          </p>
          <div className="grid grid-cols-2 gap-2">
            {SEAT_INFO.map(({ seat, label, wind, desc }) => (
              <button
                key={seat}
                onClick={() => setSelectedSeat(seat)}
                className="flex flex-col items-center gap-1 p-3 rounded-xl transition-all text-left"
                style={{
                  background: selectedSeat === seat ? 'var(--accent)' : 'var(--surface-raised)',
                  border: `1px solid ${selectedSeat === seat ? 'var(--accent)' : 'var(--border)'}`,
                }}
              >
                <span className="text-2xl">{wind}</span>
                <span className="font-semibold text-sm" style={{ color: selectedSeat === seat ? 'white' : 'var(--text-primary)' }}>
                  {label}
                </span>
                <span className="text-xs" style={{ color: selectedSeat === seat ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)' }}>
                  {desc}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Bot speed */}
        <div className="px-6 pb-4">
          <p className="text-xs uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
            Bot speed
          </p>
          <div className="flex gap-2">
            {(['slow', 'normal', 'fast'] as const).map(speed => (
              <button
                key={speed}
                onClick={() => setBotSpeed(speed)}
                className="flex-1 py-1.5 rounded-lg text-sm font-medium capitalize transition-all"
                style={{
                  background: botSpeed === speed ? 'var(--accent)' : 'var(--surface-raised)',
                  color: botSpeed === speed ? 'white' : 'var(--text-secondary)',
                  border: `1px solid ${botSpeed === speed ? 'var(--accent)' : 'var(--border)'}`,
                }}
              >
                {speed}
              </button>
            ))}
          </div>
        </div>

        {/* Start button */}
        <div className="px-6 pb-6">
          <motion.button
            className="w-full py-3.5 rounded-xl font-bold text-white text-base"
            style={{ background: 'var(--accent)' }}
            onClick={handleStart}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Start Game
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
