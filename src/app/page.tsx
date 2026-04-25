'use client';
import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import GameBoard from '@/components/board/GameBoard';
import NewGameModal from '@/components/ui/NewGameModal';
import { useGameStore } from '@/store/gameStore';
import { useSettingsStore } from '@/store/settingsStore';

export default function Home() {
  const { game } = useGameStore();
  const { theme } = useSettingsStore();
  const [showModal, setShowModal] = useState(true);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.add(prefersDark ? 'dark' : 'light');
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        useGameStore.getState().skipClaimAction();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <main className="flex-1 relative overflow-hidden" style={{ background: 'var(--board-bg)' }}>
      {game && <GameBoard />}
      <AnimatePresence>
        {showModal && (
          <NewGameModal onStart={() => setShowModal(false)} />
        )}
      </AnimatePresence>
    </main>
  );
}
