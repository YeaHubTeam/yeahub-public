import { act, render, screen } from '@testing-library/react';

import { TableCellWithTooltip } from './TableCellWithTooltip';

let resize: ResizeObserverCallback;
const disconnect = jest.fn();
const observe = jest.fn();
class Observer {
	constructor(callback: ResizeObserverCallback) {
		resize = callback;
	}
	observe = observe;
	disconnect = disconnect;
	unobserve = jest.fn();
}
const tooltip = jest.fn();
jest.mock('@/shared/ui/Tooltip', () => ({
	Tooltip: (props: { children: React.ReactNode; shouldShowTooltip: boolean }) => {
		tooltip(props.shouldShowTooltip);
		return props.children;
	},
}));
test('measures overflow on resize and disconnects observer', () => {
	global.ResizeObserver = Observer;
	const { unmount } = render(
		<TableCellWithTooltip title="Title" className="custom">
			Content
		</TableCellWithTooltip>,
	);
	const text = screen.getByText('Content');
	expect(text).toHaveClass('custom');
	expect(tooltip).toHaveBeenLastCalledWith(false);
	Object.defineProperty(text, 'clientHeight', { configurable: true, value: 10 });
	Object.defineProperty(text, 'scrollHeight', { configurable: true, value: 20 });
	act(() => resize([], {} as ResizeObserver));
	expect(tooltip).toHaveBeenLastCalledWith(true);
	unmount();
	expect(disconnect).toHaveBeenCalled();
});
