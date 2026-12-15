import type { Metadata } from 'next';
import { Alegreya, Almendra, Grenze, Grenze_Gotisch, IM_Fell_English } from 'next/font/google';
import { Rewards } from '@/components/achievements/Rewards';
import './globals.css';

// next/font downloads these at build time and serves them from this app,
// so pages never call out to Google Fonts.
// Grenze Gotisch: blackletter for names and headings. IM Fell English: a
// worn printed-book face for everything else (both set in Book.module.css).
// Grenze letters the Chess coins; it and Alegreya also serve the old pillar pages.
const gotisch = Grenze_Gotisch({ subsets: ['latin'], variable: '--font-gotisch', display: 'swap' });
const fell = IM_Fell_English({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-fell', display: 'swap' });
const display = Grenze({ subsets: ['latin'], variable: '--font-grenze', display: 'swap' });
const text = Alegreya({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-alegreya', display: 'swap', preload: false });
// Almendra letters Navigation's night sky and the Thai pages.
const almendra = Almendra({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-almendra', display: 'swap', preload: false });

export const metadata: Metadata = {
  title: 'Life RPG',
  description: 'Your life as a fantasy RPG, kept in a hero’s journal.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${gotisch.variable} ${fell.variable} ${display.variable} ${text.variable} ${almendra.variable}`}>
      <body>
        <Rewards>{children}</Rewards>
      </body>
    </html>
  );
}
