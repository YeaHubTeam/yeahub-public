import { render, screen } from '@testing-library/react';

import { Badge, CountBadge, IconBadge } from './';

test('preserves Badge as the decorative IconBadge', () => {
	expect(Badge).toBe(IconBadge);
	const { container } = render(<Badge text="3" />);
	expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
});

test('preserves the numeric count badge', () => {
	render(<CountBadge count={7} />);
	expect(screen.getByText('7')).toBeInTheDocument();
});
