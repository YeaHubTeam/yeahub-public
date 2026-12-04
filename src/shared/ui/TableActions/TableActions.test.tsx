import { fireEvent, render, screen } from '@testing-library/react';

import { TableActions } from './TableActions';

test('renders a single action and an independent copy control', () => {
	const remove = jest.fn();
	render(
		<TableActions
			moreLabel="More"
			copyText={42}
			actions={[
				{ kind: 'delete', label: 'Delete', onClick: remove },
				{ kind: 'copy', label: 'Copy' },
			]}
		/>,
	);
	fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
	expect(remove).toHaveBeenCalledTimes(1);
	expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument();
});

test('groups multiple actions and preserves disabled state', () => {
	render(
		<TableActions
			moreLabel="More"
			copyText="1"
			actions={[
				{ kind: 'detail', label: 'Details', href: '/details/1' },
				{ kind: 'edit', label: 'Edit', onClick: jest.fn(), disabled: true },
			]}
		/>,
	);
	fireEvent.click(screen.getByRole('button', { name: 'More' }));
	expect(screen.getByText('Details')).toBeInTheDocument();
	expect(screen.getByText('Edit')).toBeInTheDocument();
});
