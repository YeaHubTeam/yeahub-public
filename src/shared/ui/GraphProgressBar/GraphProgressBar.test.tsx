import { render, screen } from '@testing-library/react';

import { GraphProgressBar } from './GraphProgressBar';

test('names progress using the title or label', () => {
	const { rerender } = render(
		<GraphProgressBar currentCount={1} totalCount={2} title="Progress" />,
	);
	expect(screen.getByRole('progressbar', { name: 'Progress' })).toBeInTheDocument();
	rerender(<GraphProgressBar currentCount={1} totalCount={2} label="Half" />);
	expect(screen.getByRole('progressbar', { name: 'Half' })).toBeInTheDocument();
});
