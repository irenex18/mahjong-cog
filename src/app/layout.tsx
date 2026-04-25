import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Mahjong — Chinese Official Rules',
  description: 'Play Chinese Official Mahjong against intelligent bots',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full dark">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
