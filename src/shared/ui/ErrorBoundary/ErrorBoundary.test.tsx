import { render, screen } from '@testing-library/react';

import { ErrorBoundary } from './ErrorBoundary';

test('renders fallback when a child throws', () => {
	const log = jest.spyOn(console, 'error').mockImplementation(() => {});
	const Broken = () => {
		throw new Error('test failure');
	};
	render(
		<ErrorBoundary fallback={<span>Fallback</span>}>
			<Broken />
		</ErrorBoundary>,
	);
	expect(screen.getByText('Fallback')).toBeInTheDocument();
	log.mockRestore();
});
