import { render, screen } from '@testing-library/react';

import { AppLogo } from './AppLogo';

jest.mock('@/shared/config', () => ({
	Header: { LOGO_ALT: 'logo' },
	i18Namespace: { header: 'header' },
}));
jest.mock('next-intl/server', () => ({
	getLocale: () => Promise.resolve('ru'),
	getTranslations: () => Promise.resolve((key: string) => key),
}));
jest.mock('@/shared/assets', () => ({
	logoDark: '/dark.avif',
	logoLight: '/light.avif',
	LogoText: ({ className }: { className?: string }) => (
		<svg role="img" aria-label="Logo" className={className} />
	),
}));
jest.mock('@/shared/config/navigation', () => ({
	Link: ({
		children,
		href,
		locale: _locale,
		...props
	}: {
		children: React.ReactNode;
		href: string;
		locale: string;
	} & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
		<a href={href} {...props}>
			{children}
		</a>
	),
}));
jest.mock('next/image', () => {
	const MockImage = ({ alt, src }: { alt: string; src: string }) => (
		<span role="img" aria-label={alt} data-src={src} />
	);
	return MockImage;
});
test('preserves selected logo, route and fill options', async () => {
	render(await AppLogo({ logoType: 'light', navigateTo: '/dashboard', fill: 'white' }));
	expect(screen.getByRole('link')).toHaveAttribute('href', '/dashboard');
	expect(screen.getByRole('img', { name: 'logo' })).toHaveAttribute('data-src', '/light.avif');
	expect(screen.getByRole('img', { name: 'Logo' })).toHaveClass('white');
});

test('footer displays logo text with the server-rendered component', async () => {
	render(await AppLogo({ navigationFooter: true }));
	expect(screen.getByRole('img', { name: 'Logo' })).toBeInTheDocument();
});
test('open sidebar hides logo text and disabled is non-link', async () => {
	render(await AppLogo({ isOpen: true, disabled: true }));
	expect(screen.queryByRole('img', { name: 'Logo' })).not.toBeInTheDocument();
	expect(screen.queryByRole('link')).not.toBeInTheDocument();
});
