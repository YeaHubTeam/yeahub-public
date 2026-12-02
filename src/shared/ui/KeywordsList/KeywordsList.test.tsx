import { render, screen } from '@testing-library/react';

import { KeywordsList } from './KeywordsList';

jest.mock('next-intl', () => ({ useLocale: () => 'ru' }));
jest.mock('next/navigation', () => ({
	useSearchParams: () => new URLSearchParams('specialization=frontend'),
}));
test('keeps the existing Next default and supports an explicit React prefix', () => {
	const { rerender } = render(<KeywordsList keywords={['a & b']} />);
	expect(screen.getByRole('link')).toHaveAttribute(
		'href',
		'/ru/questions/frontend?page=1&status=all&titleOrDescription=a%20%26%20b',
	);
	rerender(<KeywordsList keywords={['a & b']} path="/topics?q=" pathMode="prefix" />);
	expect(screen.getByRole('link')).toHaveAttribute('href', '/topics?q=a%20%26%20b');
});
