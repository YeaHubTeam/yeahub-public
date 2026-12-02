import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Tooltip } from './Tooltip';

it('describes the focused trigger and closes on blur', async () => {
	const user = userEvent.setup();
	render(
		<>
			<Tooltip title="Help" titleVariant="body2">
				<button>Trigger</button>
			</Tooltip>
			<button>Next</button>
		</>,
	);
	await user.tab();
	const trigger = screen.getByRole('button', { name: 'Trigger' });
	const tooltip = await screen.findByRole('tooltip');
	expect(trigger).toHaveAttribute('aria-describedby', tooltip.id);
	expect(tooltip).toHaveTextContent('Help');
	await user.tab();
	expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
});

it('opens and closes on hover', async () => {
	const user = userEvent.setup();
	render(
		<Tooltip title="Help">
			<button>Trigger</button>
		</Tooltip>,
	);
	const trigger = screen.getByRole('button', { name: 'Trigger' });
	await user.hover(trigger);
	expect(await screen.findByRole('tooltip')).toHaveTextContent('Help');
	await user.unhover(trigger);
	await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
});

it('preserves the trigger click handler and its existing ref', async () => {
	const { createRef } = await import('react');
	const onClick = jest.fn();
	const ref = createRef<HTMLButtonElement>();
	const user = userEvent.setup();
	render(
		<Tooltip title="Help">
			<button ref={ref} onClick={onClick}>
				Trigger
			</button>
		</Tooltip>,
	);
	const trigger = screen.getByRole('button', { name: 'Trigger' });
	expect(ref.current).toBe(trigger);
	await user.click(trigger);
	expect(onClick).toHaveBeenCalledTimes(1);
	expect(await screen.findByRole('tooltip')).toBeInTheDocument();
});
