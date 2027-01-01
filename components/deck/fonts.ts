import { Dela_Gothic_One, Covered_By_Your_Grace } from 'next/font/google';

const display = Dela_Gothic_One({ weight: '400', subsets: ['latin'], variable: '--display' });
const marker = Covered_By_Your_Grace({ weight: '400', subsets: ['latin'], variable: '--marker' });

export const deckFonts = `${display.variable} ${marker.variable}`;
