import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Tooltip } from '@/shared/ui/Tooltip';

import { StatusChip } from './StatusChip';
import { StatusChipSkeleton } from './StatusChip.skeleton';

const status = { text: 'Ready', variant: 'green' } as const;
test('static status remains noninteractive and legacy medium is opt in', () => {
	const { container } = render(<StatusChip status={status} size="medium-rounded" />);
	expect(container.querySelector('button')).toBeNull();
	expect(screen.getByTestId('StatusChip')).toHaveClass('size-medium-rounded');
});
test('button exposes selected and disabled states', () => {
	const click = jest.fn();
	const { rerender } = render(<StatusChip status={status} isActive onClick={click} />);
	const button = screen.getByRole('button', { name: 'Ready' });
	expect(button).toHaveAttribute('type', 'button');
	expect(button).toHaveAttribute('aria-pressed', 'true');
	fireEvent.click(button);
	expect(click).toHaveBeenCalledTimes(1);
	rerender(<StatusChip status={status} onClick={click} disabled />);
	fireEvent.click(screen.getByRole('button', { name: 'Ready' }));
	expect(click).toHaveBeenCalledTimes(1);
});
test('skeleton size follows selected variant', () => {
	const { container } = render(<StatusChipSkeleton size="medium-rounded" />);
	expect(container.firstChild).toHaveStyle({ height: '32px', borderRadius: '8px' });
});

test('Tooltip describes the actual focused button', async () => {
	const user = userEvent.setup();
	render(
		<Tooltip title="Status details">
			<StatusChip status={status} onClick={jest.fn()} />
		</Tooltip>,
	);
	await user.tab();
	const button = screen.getByRole('button', { name: 'Ready' });
	const tooltip = await screen.findByRole('tooltip');
	expect(button).toHaveFocus();
	expect(button).toHaveAttribute('aria-describedby', tooltip.id);
});
