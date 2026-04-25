'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  theme: 'dark' | 'light' | 'system';
  botSpeed: 'slow' | 'normal' | 'fast';
  showHints: boolean;
  setTheme: (theme: SettingsState['theme']) => void;
  setBotSpeed: (speed: SettingsState['botSpeed']) => void;
  setShowHints: (show: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'dark',
      botSpeed: 'normal',
      showHints: false,
      setTheme: (theme) => set({ theme }),
      setBotSpeed: (botSpeed) => set({ botSpeed }),
      setShowHints: (showHints) => set({ showHints }),
    }),
    { name: 'mahjong-settings' },
  ),
);
