'use client';
import { motion } from 'framer-motion';
import TileGroup from '@/components/tiles/TileGroup';
import { sortTiles } from '@/lib/tiles/tileUtils';
import type { PlayerState } from '@/store/types';
import type { Tile } from '@/lib/tiles/types';

interface PlayerSeatProps {
  player: PlayerState;
  isHuman: boolean;
  isActive: boolean;
  selectedTileKey?: string;
  onTileClick?: (tile: Tile) => void;
  position: 'bottom' | 'top' | 'left' | 'right';
}

const WIND_LABELS: Record<string, string> = {
  east: 'E', south: 'S', west: 'W', north: 'N',
};

export default function PlayerSeat({
  player,
  isHuman,
  isActive,
  selectedTileKey,
  onTileClick,
  position,
}: PlayerSeatProps) {
  const { hand, seat, score, isDealer, discardPond } = player;

  const allConcealedTiles = [...hand.concealed, ...(hand.drawnTile ? [hand.drawnTile] : [])];
  const sortedConcealed = isHuman ? sortTiles(allConcealedTiles) : allConcealedTiles;

  const isBottom = position === 'bottom';
  const isTop = position === 'top';

  return (
    <div className={['flex', isBottom || isTop ? 'flex-col' : 'flex-col', 'items-center gap-2'].join(' ')}>
      {/* Player info bar */}
      <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
        <span
          className="px-1.5 py-0.5 rounded font-mono text-xs"
          style={{
            background: isActive ? 'var(--accent)' : 'var(--surface)',
            color: isActive ? 'white' : 'var(--text-secondary)',
          }}
        >
          {WIND_LABELS[seat]}
        </span>
        {isDealer && (
          <span className="text-yellow-400 text-xs">★</span>
        )}
        <span style={{ color: 'var(--text-primary)' }}>{score} pts</span>
        {isActive && !isHuman && (
          <motion.div
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: 'var(--accent)' }}
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ repeat: Infinity, duration: 1 }}
          />
        )}
      </div>

      {/* Declared melds */}
      {hand.melds.length > 0 && (
        <div className="flex gap-1">
          {hand.melds.map((meld, i) => (
            <div key={i} className="flex gap-0.5">
              <TileGroup
                tiles={meld.tiles}
                size="sm"
                gap="tight"
              />
            </div>
          ))}
        </div>
      )}

      {/* Bonus tiles */}
      {hand.bonusTiles.length > 0 && (
        <div className="flex gap-0.5 opacity-70">
          <TileGroup tiles={hand.bonusTiles} size="sm" gap="tight" />
        </div>
      )}

      {/* Main hand */}
      <TileGroup
        tiles={isHuman ? sortedConcealed : allConcealedTiles.map(() => null)}
        selectedKey={isHuman ? selectedTileKey : undefined}
        playableKeys={isHuman ? new Set(allConcealedTiles.map(t => t.key)) : undefined}
        onTileClick={isHuman && onTileClick ? (tile) => onTileClick(tile) : undefined}
        size={isBottom ? 'lg' : 'sm'}
        gap="tight"
      />

      {/* Discard pond */}
      {discardPond.length > 0 && (
        <div
          className="max-w-48 rounded p-1"
          style={{ background: 'var(--surface)' }}
        >
          <TileGroup
            tiles={discardPond.slice(-18)}
            size="sm"
            gap="grid"
            className="flex-wrap max-w-44"
          />
        </div>
      )}
    </div>
  );
}
