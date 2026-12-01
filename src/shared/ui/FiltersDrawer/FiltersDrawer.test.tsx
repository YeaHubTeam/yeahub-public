import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { FiltersDrawer } from './FiltersDrawer';

jest.mock('@/shared/libs', () => {
	const React = jest.requireActual<typeof import('react')>('react');
	return {
		useModal: () => {
			const [isOpen, setOpen] = React.useState(false);
			return { isOpen, onToggle: () => setOpen(!isOpen), onClose: () => setOpen(false) };
		},
		useScreenSize: () => ({ isMobileS: true }),
	};
});

it('opens and closes the mobile filters drawer', async () => {
	const user = userEvent.setup();
	render(<FiltersDrawer hasFilters>Filters content</FiltersDrawer>);
	await user.click(screen.getByRole('button', { name: 'go to filter' }));
	const drawer = await screen.findByRole('dialog');
	expect(drawer).toHaveClass('drawer-mobile');
	expect(drawer).toHaveTextContent('Filters content');
	await user.keyboard('{Escape}');
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('exposes an accessible loading status in the skeleton', async () => {
	const { FiltersDrawerSkeleton } = await import('./FiltersDrawer.skeleton');
	render(<FiltersDrawerSkeleton />);
	expect(screen.getByRole('status', { name: 'Loading filters' })).toBeInTheDocument();
});
