import { act, fireEvent, render, screen } from '@testing-library/react';

import { SearchInput } from './SearchInput';

afterEach(() => jest.useRealTimers());
it('searches immediately by default', () => {
	const onSearch = jest.fn();
	render(<SearchInput onSearch={onSearch} />);
	fireEvent.change(screen.getByRole('textbox'), { target: { value: 'abc' } });
	expect(onSearch).toHaveBeenCalledWith('abc');
});
it('debounces latest value, updates callback and cancels on unmount', () => {
	jest.useFakeTimers();
	const first = jest.fn(),
		next = jest.fn();
	const { rerender, unmount } = render(<SearchInput onSearch={first} searchDelayMs={500} />);
	fireEvent.change(screen.getByRole('textbox'), { target: { value: 'a' } });
	rerender(<SearchInput onSearch={next} searchDelayMs={500} />);
	fireEvent.change(screen.getByRole('textbox'), { target: { value: 'ab' } });
	act(() => jest.advanceTimersByTime(500));
	expect(first).not.toHaveBeenCalled();
	expect(next).toHaveBeenCalledTimes(1);
	expect(next).toHaveBeenCalledWith('ab');
	fireEvent.change(screen.getByRole('textbox'), { target: { value: 'abc' } });
	unmount();
	act(() => jest.runAllTimers());
	expect(next).toHaveBeenCalledTimes(1);
});
it('cancels stale work when currentValue or delay changes', () => {
	jest.useFakeTimers();
	const callback = jest.fn();
	const { rerender } = render(
		<SearchInput onSearch={callback} searchDelayMs={500} currentValue="" />,
	);
	fireEvent.change(screen.getByRole('textbox'), { target: { value: 'stale' } });
	rerender(<SearchInput onSearch={callback} searchDelayMs={100} currentValue="reset" />);
	act(() => jest.runAllTimers());
	expect(callback).not.toHaveBeenCalled();
	expect(screen.getByRole('textbox')).toHaveValue('reset');
});
