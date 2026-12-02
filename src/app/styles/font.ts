import localFont from 'next/font/local';

// Manrope v23 subsets from Google Fonts; see fonts/OFL.txt for the license.
export const manrope = localFont({
	src: [
		{ path: './fonts/latin.woff2', weight: '200 800', style: 'normal' },
		{ path: './fonts/latin-ext.woff2', weight: '200 800', style: 'normal' },
		{ path: './fonts/cyrillic.woff2', weight: '200 800', style: 'normal' },
		{ path: './fonts/cyrillic-ext.woff2', weight: '200 800', style: 'normal' },
		{ path: './fonts/greek.woff2', weight: '200 800', style: 'normal' },
		{ path: './fonts/vietnamese.woff2', weight: '200 800', style: 'normal' },
	],
	display: 'swap',
	variable: '--font-manrope',
});
