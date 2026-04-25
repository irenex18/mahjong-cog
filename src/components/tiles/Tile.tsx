'use client';
import { motion } from 'framer-motion';
import { TILE_META_MAP, SUIT_COLORS } from '@/constants/tiles';
import type { Tile as TileType } from '@/lib/tiles/types';

interface TileProps {
  tile: TileType | null; // null = face-down
  size?: 'sm' | 'md' | 'lg';
  isSelected?: boolean;
  isPlayable?: boolean;
  isDisabled?: boolean;
  isBonus?: boolean;
  onClick?: () => void;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-8 h-11 text-base',
  md: 'w-10 h-14 text-lg',
  lg: 'w-12 h-16 text-xl',
};

export default function Tile({
  tile,
  size = 'md',
  isSelected = false,
  isPlayable = false,
  isDisabled = false,
  onClick,
  className = '',
}: TileProps) {
  const meta = tile ? TILE_META_MAP[tile.id] : null;
  const suitColor = meta ? SUIT_COLORS[meta.suit] : undefined;

  return (
    <motion.button
      onClick={onClick}
      disabled={isDisabled || !onClick}
      className={[
        SIZE_CLASSES[size],
        'relative flex flex-col items-center justify-center rounded',
        'font-bold select-none cursor-pointer',
        'transition-colors duration-150',
        tile ? 'shadow-md' : '',
        isSelected
          ? 'ring-2 ring-yellow-400 -translate-y-2'
          : isPlayable
          ? 'hover:-translate-y-1 hover:brightness-110'
          : '',
        isDisabled ? 'opacity-50 cursor-not-allowed' : '',
        className,
      ].join(' ')}
      style={{
        backgroundColor: tile ? 'var(--tile-bg)' : 'var(--tile-back)',
        color: suitColor ?? 'var(--tile-face)',
      }}
      whileHover={isPlayable && !isDisabled ? { y: -4 } : {}}
      whileTap={onClick && !isDisabled ? { scale: 0.96 } : {}}
      layout
    >
      {tile && meta ? (
        <>
          <span className="leading-none" style={{ fontSize: size === 'sm' ? '1rem' : size === 'md' ? '1.25rem' : '1.5rem' }}>
            {meta.glyph}
          </span>
          {tile.isBonus && (
            <span
              className="absolute top-0 right-0 text-xs leading-none px-0.5"
              style={{ color: 'var(--suit-bonus)', fontSize: '0.55rem' }}
            >
              ✿
            </span>
          )}
        </>
      ) : (
        <span
          className="w-full h-full rounded"
          style={{
            background: 'repeating-linear-gradient(45deg, var(--tile-back-pattern), var(--tile-back-pattern) 3px, var(--tile-back) 3px, var(--tile-back) 9px)',
          }}
        />
      )}
    </motion.button>
  );
}
