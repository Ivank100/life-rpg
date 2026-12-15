import { Trirong } from 'next/font/google';

/** Letters the Thai words: the app's other fonts have no Thai. Loaded only by the Thai pages. */
export const trirong = Trirong({ subsets: ['thai'], weight: '600', variable: '--font-thai', display: 'swap' });
