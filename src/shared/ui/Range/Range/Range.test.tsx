import { act, fireEvent, render } from '@testing-library/react';

import { Range } from './Range';

it('handles nonzero minimum and external value changes', () => {
	const onChange = jest.fn();
	const { container, rerender } = render(
		<Range min={10} max={20} value={15} onChange={onChange} />,
	);
	const input = container.querySelector('input[type="range"]')!;
	expect(container.querySelector('.track')).toHaveStyle({ width: '50%' });
	expect(container.querySelector('.label')).toHaveStyle({ left: '50%' });
	fireEvent.change(input, { target: { value: '18' } });
	expect(onChange).toHaveBeenCalledWith(18);
	rerender(<Range min={10} max={20} value={20} onChange={onChange} />);
	expect(container.querySelector('.label')).toHaveStyle({ left: '100%' });
});
it('handles equal bounds and invalid scale step without nonfinite values', () => {
	const { container } = render(
		<Range min={5} max={5} value={5} step={0} hasScale onChange={jest.fn()} />,
	);
	expect(container.querySelector('.track')).toHaveStyle({ width: '0%' });
	expect(container.querySelector('.steps')).not.toBeInTheDocument();
});
it('renders steps for the actual min-to-max interval', () => {
	const { container } = render(
		<Range min={1} max={5} value={2} step={1} hasScale onChange={jest.fn()} />,
	);
	expect(container.querySelectorAll('.step')).toHaveLength(5);
	expect(container.querySelector('.steps')).toHaveStyle({ gridTemplateColumns: 'repeat(5,0px)' });
});

it.each([
	{ min: -0.3, max: 0.3, step: 0.1, expected: ['-0.3', '-0.2', '-0.1', '0', '0.1', '0.2', '0.3'] },
	{ min: -2, max: 3, step: 2, expected: ['-2', '0', '2'] },
	{ min: 2, max: 3, step: 0.3, expected: ['2', '2.3', '2.6', '2.9'] },
])(
	'creates consistent indexed scale for $min to $max step $step',
	({ min, max, step, expected }) => {
		const { container } = render(
			<Range min={min} max={max} value={min} step={step} hasScale onChange={jest.fn()} />,
		);
		expect([...container.querySelectorAll('.number')].map((e) => e.textContent)).toEqual(expected);
		expect(container.querySelector('.steps')).toHaveStyle({
			gridTemplateColumns: `repeat(${expected.length},0px)`,
		});
	},
);
it('limits tiny-step marks without altering the input step', () => {
	const { container, getByRole } = render(
		<Range
			aria-label="Score"
			min={0}
			max={1}
			value={0}
			step={Number.MIN_VALUE}
			hasScale
			onChange={jest.fn()}
		/>,
	);
	expect(getByRole('slider', { name: 'Score' })).toHaveAttribute('step', String(Number.MIN_VALUE));
	expect(container.querySelectorAll('.step')).toHaveLength(101);
	expect(container.querySelector('.steps')).toHaveStyle({ gridTemplateColumns: 'repeat(101,0px)' });
});
it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])(
	'does not render a scale for invalid step %s',
	(step) => {
		const { container } = render(
			<Range min={0} max={10} value={0} step={step} hasScale onChange={jest.fn()} />,
		);
		expect(container.querySelector('.steps')).not.toBeInTheDocument();
	},
);
it('observes container width and disconnects', () => {
	const original = global.ResizeObserver;
	let callback: ResizeObserverCallback | undefined;
	const observe = jest.fn(),
		disconnect = jest.fn();
	global.ResizeObserver = jest.fn().mockImplementation((cb: ResizeObserverCallback) => {
		callback = cb;
		return { observe, disconnect, unobserve: jest.fn() };
	});
	const width = jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(200);
	try {
		const { container, unmount } = render(
			<Range min={0} max={10} step={1} value={5} hasScale onChange={jest.fn()} />,
		);
		expect(observe).toHaveBeenCalled();
		expect(container.querySelector('.steps')).toHaveStyle({ width: '178px' });
		width.mockReturnValue(300);
		act(() => callback?.([], {} as ResizeObserver));
		expect(container.querySelector('.steps')).toHaveStyle({ width: '278px' });
		unmount();
		expect(disconnect).toHaveBeenCalled();
	} finally {
		width.mockRestore();
		global.ResizeObserver = original;
	}
});

it('remeasures on window resize when ResizeObserver is unavailable', () => {
	const original = global.ResizeObserver;
	global.ResizeObserver = undefined as unknown as typeof ResizeObserver;
	const width = jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(100);
	const remove = jest.spyOn(window, 'removeEventListener');
	try {
		const { container, unmount } = render(
			<Range min={0} max={2} step={1} value={0} hasScale onChange={jest.fn()} />,
		);
		width.mockReturnValue(150);
		act(() => {
			window.dispatchEvent(new Event('resize'));
		});
		expect(container.querySelector('.steps')).toHaveStyle({ width: '128px' });
		unmount();
		expect(remove).toHaveBeenCalledWith('resize', expect.any(Function));
	} finally {
		width.mockRestore();
		remove.mockRestore();
		global.ResizeObserver = original;
	}
});
