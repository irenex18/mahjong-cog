'use client';
import { motion, AnimatePresence } from 'framer-motion';
import Tile from '@/components/tiles/Tile';
import type { Tile as TileType } from '@/lib/tiles/types';

interface CenterPileProps {
  wallCount: number;
  roundWind: string;
  lastDiscard?: TileType;
}

const WIND_GLYPH: Record<string, string> = {
  east: '🀀', south: '🀁', west: '🀂', north: '🀃',
};

export default function CenterPile({ wallCount, roundWind, lastDiscard }: CenterPileProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3">
      {/* Round wind indicator */}
      <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
        <span className="text-xl">{WIND_GLYPH[roundWind]}</span>
        <span className="uppercase tracking-wider font-medium">{roundWind} round</span>
      </div>

      {/* Last discard */}
      <div className="flex flex-col items-center gap-1">
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>last discard</span>
        <div className="min-h-14 flex items-center justify-center">
          <AnimatePresence mode="popLayout">
            {lastDiscard ? (
              <motion.div
                key={lastDiscard.key}
                initial={{ scale: 0.6, opacity: 0, y: -10 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              >
                <Tile tile={lastDiscard} size="lg" />
              </motion.div>
            ) : (
              <div
                className="w-12 h-16 rounded border-2 border-dashed"
                style={{ borderColor: 'var(--border)' }}
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Wall count */}
      <div className="flex items-center gap-2">
        <div
          className="h-2 rounded-full transition-all duration-300"
          style={{
            width: `${Math.max(8, (wallCount / 68) * 96)}px`,
            background: wallCount > 20
              ? 'var(--success)'
              : wallCount > 8
              ? '#f59e0b'
              : 'var(--danger)',
          }}
        />
        <span className="text-xs font-mono tabular-nums" style={{ color: 'var(--text-secondary)' }}>
          {wallCount}
        </span>
      </div>
    </div>
  );
}
