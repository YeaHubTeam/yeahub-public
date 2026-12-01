import { render, screen } from '@testing-library/react';

import { AdditionalStatInfoList } from './AdditionalStatInfoList';

jest.mock('@/shared/config/navigation', () => ({
	Link: ({ href, children }: { href: string; children: React.ReactNode }) => (
		<a href={href}>{children}</a>
	),
}));
test('makes only entries with a route into links', () => {
	render(
		<AdditionalStatInfoList
			statsInfo={[
				{ title: 'Link', value: '1', route: '/items' },
				{ title: 'Plain', value: '2' },
			]}
		/>,
	);
	expect(screen.getByRole('link')).toHaveAttribute('href', '/items');
	expect(screen.getByText('Plain').closest('a')).toBeNull();
});
