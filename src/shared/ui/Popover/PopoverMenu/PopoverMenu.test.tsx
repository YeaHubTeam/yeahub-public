import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { PopoverMenu } from './PopoverMenu';

jest.mock('next/link', () => ({
	__esModule: true,
	default: ({ children, href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
		<a href={href} {...props}>
			{children}
		</a>
	),
}));
jest.mock('../../Tooltip', () => ({
	Tooltip: ({ children }: { children: React.ReactNode }) => children,
}));

it('preserves links and closes after activation', async () => {
	const toggle = jest.fn();
	const click = jest.fn();
	const user = userEvent.setup();
	render(
		<PopoverMenu
			menuItems={[{ title: 'Destination', link: '#destination', onClick: click }]}
			onToggleOpenPopover={toggle}
		/>,
	);
	const link = screen.getByRole('link', { name: 'Destination' });
	expect(link).toHaveAttribute('href', '#destination');
	await user.click(link);
	expect(click).toHaveBeenCalledTimes(1);
	expect(toggle).toHaveBeenCalledTimes(1);
});
