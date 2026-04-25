'use client';
import { motion } from 'framer-motion';
import type { MeldOption, Tile } from '@/lib/tiles/types';

interface ActionBarProps {
  claimOptions: MeldOption[];
  onClaim: (meldType: string, tiles: Tile[]) => void;
  onSkip: () => void;
}

const BUTTON_STYLES: Record<string, { bg: string; label: string }> = {
  mahjong: { bg: 'var(--accent)', label: '🀄 Mahjong!' },
  pong: { bg: '#7c3aed', label: 'Pong' },
  kong: { bg: '#b45309', label: 'Kong' },
  chow: { bg: '#16a34a', label: 'Chi' },
};

export default function ActionBar({ claimOptions, onClaim, onSkip }: ActionBarProps) {
  const hasMahjong = claimOptions.some(o => o.type === 'mahjong');
  const chowOptions = claimOptions.filter(o => o.type === 'chow');
  const otherOptions = claimOptions.filter(o => o.type !== 'chow' && o.type !== 'mahjong');

  return (
    <motion.div
      className="fixed bottom-0 left-0 right-0 flex justify-center items-center gap-3 p-4"
      style={{
        background: 'linear-gradient(to top, rgba(0,0,0,0.9) 60%, transparent)',
        zIndex: 50,
      }}
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 80, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
    >
      {/* Mahjong first (highest priority) */}
      {hasMahjong && (
        <ActionButton
          label={BUTTON_STYLES['mahjong']!.label}
          bg={BUTTON_STYLES['mahjong']!.bg}
          onClick={() => onClaim('mahjong', [])}
          pulse
        />
      )}

      {/* Pong / Kong */}
      {otherOptions.map((opt, i) => {
        const style = BUTTON_STYLES[opt.type] ?? { bg: 'var(--surface)', label: opt.type };
        const tiles = 'tiles' in opt ? opt.tiles : [];
        return (
          <ActionButton
            key={`${opt.type}-${i}`}
            label={style.label}
            bg={style.bg}
            onClick={() => onClaim(opt.type, tiles)}
          />
        );
      })}

      {/* Chi options (may have multiple) */}
      {chowOptions.map((opt, i) => {
        const tiles = 'tiles' in opt ? opt.tiles : [];
        const label = tiles.length === 3
          ? `Chi ${tiles.map(t => t.value).join('-')}`
          : 'Chi';
        return (
          <ActionButton
            key={`chow-${i}`}
            label={label}
            bg={BUTTON_STYLES['chow']!.bg}
            onClick={() => onClaim('chow', tiles)}
          />
        );
      })}

      {/* Skip */}
      <ActionButton
        label="Skip"
        bg="var(--surface-raised)"
        onClick={onSkip}
        secondary
      />
    </motion.div>
  );
}

function ActionButton({
  label, bg, onClick, pulse = false, secondary = false,
}: {
  label: string; bg: string; onClick: () => void; pulse?: boolean; secondary?: boolean;
}) {
  return (
    <motion.button
      className="px-5 py-2.5 rounded-lg font-bold text-sm text-white shadow-lg"
      style={{ background: bg, border: secondary ? '1px solid var(--border)' : 'none' }}
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
      animate={pulse ? { boxShadow: ['0 0 0 0 rgba(59,130,246,0.7)', '0 0 0 8px rgba(59,130,246,0)'] } : {}}
      transition={pulse ? { repeat: Infinity, duration: 1.2 } : {}}
    >
      {label}
    </motion.button>
  );
}
