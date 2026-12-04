import { render, screen } from '@testing-library/react';

import { AuthorInfo } from './AuthorInfo';

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('@/shared/config', () => ({
	i18Namespace: { translation: 'translation' },
	Translation: { AUTHOR: 'author' },
	ROUTES: { users: { page: '/users/:id' } },
}));
test('preserves the default author route and accepts an explicit route template', () => {
	const { rerender } = render(<AuthorInfo createdBy={{ id: '42', username: 'Alice' }} />);
	expect(screen.getByRole('link', { name: 'Alice' })).toHaveAttribute('href', '/users/42');
	rerender(
		<AuthorInfo createdBy={{ id: '42', username: 'Alice' }} path="/profiles/:id" isCenter />,
	);
	expect(screen.getByRole('link', { name: 'Alice' })).toHaveAttribute('href', '/profiles/42');
});
