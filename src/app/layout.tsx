import type { Metadata } from 'next';
import { Alegreya, Grenze } from 'next/font/google';
import './globals.css';

// next/font downloads these at build time and serves them from this app,
// so pages never call out to Google Fonts.
// Grenze: roman capitals cut with blackletter, for names and headings. (Its
// sister Grenze Gotisch was tried first, but its N reads as "ll".)
// Alegreya: a calligraphic book face for everything else.
const display = Grenze({ subsets: ['latin'], variable: '--font-grenze', display: 'swap' });
const text = Alegreya({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-alegreya', display: 'swap' });

export const metadata: Metadata = {
  title: 'Life RPG',
  description: 'Your life as a fantasy RPG, kept in a hero’s journal.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
