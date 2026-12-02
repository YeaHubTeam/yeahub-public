import { fireEvent, render, screen } from '@testing-library/react';

import { BaseFilterSection } from './BaseFilterSection';

const data = [
	{ id: 'one', title: 'One', active: true },
	{ id: 'two', title: 'Two', disabled: true, tooltip: 'Unavailable' },
];
test.each(['base', 'accent'] as const)('%s blocks disabled and exposes active state', (variant) => {
	const click = jest.fn();
	render(<BaseFilterSection title="Filter" data={data} onClick={click} variant={variant} />);
	fireEvent.click(screen.getByText('One'));
	expect(click).toHaveBeenCalledWith('one');
	fireEvent.click(screen.getByText('Two'));
	expect(click).toHaveBeenCalledTimes(1);
});
test('custom render gets safe callback and all-active', () => {
	const click = jest.fn();
	render(
		<BaseFilterSection
			title="Filter"
			data={data}
			onClick={click}
			isAllActive
			renderItem={({ item, onClick, active, disabled }) => (
				<button type="button" onClick={onClick} data-active={active} data-disabled={disabled}>
					{item.title}
				</button>
			)}
		/>,
	);
	const disabled = screen.getByRole('button', { name: 'Two', hidden: true });
	expect(disabled).toHaveAttribute('data-active', 'true');
	fireEvent.click(disabled);
	expect(click).not.toHaveBeenCalled();
});
test('does not expose read-only chips as buttons', () => {
	render(<BaseFilterSection title="Filter" data={[data[0]]} />);
	expect(screen.queryByRole('button')).toBeNull();
});

test.each(['base', 'accent'] as const)('global disabled blocks %s activation', (variant) => {
	const click = jest.fn();
	render(
		<BaseFilterSection title="Filter" data={data} onClick={click} disabled variant={variant} />,
	);
	fireEvent.click(screen.getByText('One'));
	fireEvent.keyDown(screen.getByText('One'), { key: 'Enter' });
	expect(click).not.toHaveBeenCalled();
});
test('supports image size and extra chip class', () => {
	render(
		<BaseFilterSection
			title="Filter"
			data={[{ id: 1, title: 'Image', imageSrc: '/icon.png' }]}
			imageSize={36}
			chipClassName="extra"
		/>,
	);
	expect(screen.getByAltText('Image')).toHaveAttribute('width', '36');
	expect(screen.getByText('Image').closest('[data-testid="chip"]')).toHaveClass('extra');
});
