import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { WarningPopover } from './WarningPopover';

test('opens on focus and closes on blur', async () => {
	render(<WarningPopover text="Warning text" />);
	const button = screen.getByRole('button', { name: 'Warning text' });
	fireEvent.focus(button);
	await waitFor(() => expect(screen.getByText('Warning text')).toBeInTheDocument());
	fireEvent.blur(button);
	await waitFor(() => expect(screen.queryByText('Warning text')).not.toBeInTheDocument());
});

test('keeps focus and hover independent and toggles clicks', async () => {
	render(<WarningPopover text="Warning text" />);
	const button = screen.getByRole('button', { name: 'Warning text' });
	fireEvent.mouseEnter(button);
	fireEvent.focus(button);
	fireEvent.mouseLeave(button);
	expect(screen.getByText('Warning text')).toBeInTheDocument();
	fireEvent.mouseEnter(button);
	fireEvent.blur(button);
	expect(screen.getByText('Warning text')).toBeInTheDocument();
	fireEvent.click(button);
	fireEvent.click(button);
	await waitFor(() => expect(screen.queryByText('Warning text')).not.toBeInTheDocument());
});
