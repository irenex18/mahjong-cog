'use client';
import { AnimatePresence, motion } from 'framer-motion';
import Tile from './Tile';
import type { Tile as TileType } from '@/lib/tiles/types';

interface TileGroupProps {
  tiles: (TileType | null)[];
  selectedKey?: string;
  playableKeys?: Set<string>;
  size?: 'sm' | 'md' | 'lg';
  onTileClick?: (tile: TileType, index: number) => void;
  gap?: 'tight' | 'normal' | 'grid';
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

const GAP_CLASSES = {
  tight: 'gap-0.5',
  normal: 'gap-1',
  grid: 'gap-1 flex-wrap',
};

export default function TileGroup({
  tiles,
  selectedKey,
  playableKeys,
  size = 'md',
  onTileClick,
  gap = 'normal',
  orientation = 'horizontal',
  className = '',
}: TileGroupProps) {
  return (
    <motion.div
      className={[
        'flex',
        orientation === 'vertical' ? 'flex-col' : 'flex-row',
        GAP_CLASSES[gap],
        className,
      ].join(' ')}
      layout
    >
      <AnimatePresence>
        {tiles.map((tile, i) => (
          <motion.div
            key={tile?.key ?? `empty-${i}`}
            layout
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.15 }}
          >
            <Tile
              tile={tile}
              size={size}
              isSelected={tile ? tile.key === selectedKey : false}
              isPlayable={tile ? playableKeys?.has(tile.key) ?? false : false}
              onClick={tile && onTileClick ? () => onTileClick(tile, i) : undefined}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
