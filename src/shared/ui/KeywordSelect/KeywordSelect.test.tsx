import { act, fireEvent, render, screen } from '@testing-library/react';

import type { KeywordSelectProps } from './KeywordSelect';
import { KeywordSelect } from './KeywordSelect';

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('@/shared/config', () => ({ i18Namespace: { translation: 'translation' } }));

afterEach(() => jest.useRealTimers());
it('searches, excludes selected values, selects and clears via the supplied query hook', () => {
	jest.useFakeTimers();
	const query = jest.fn(() => ({ data: { data: ['java', 'rust'] } }));
	const onChange = jest.fn();
	render(
		<KeywordSelect
			onChange={onChange}
			selectedKeywords={['rust']}
			getKeywordsQuery={query as unknown as KeywordSelectProps['getKeywordsQuery']}
		/>,
	);
	const input = screen.getByRole('textbox');
	fireEvent.change(input, { target: { value: 'jav' } });
	act(() => jest.advanceTimersByTime(500));
	expect(query).toHaveBeenLastCalledWith({ limit: 100, title: 'jav' });
	fireEvent.click(input);
	expect(screen.getByText('java')).toBeInTheDocument();
	expect(screen.queryByText('rust')).not.toBeInTheDocument();
	fireEvent.click(screen.getByRole('option', { name: 'java' }));
	expect(onChange).toHaveBeenCalledWith('java');
});
it('uses the existing empty option without fake data', () => {
	const query = jest.fn(() => ({ data: { data: [] } }));
	render(
		<KeywordSelect
			onChange={jest.fn()}
			getKeywordsQuery={query as unknown as KeywordSelectProps['getKeywordsQuery']}
		/>,
	);
	fireEvent.click(screen.getByTestId('dropdown-select'));
	expect(screen.getByRole('option')).toHaveAttribute('aria-disabled', 'true');
});

it('shows the existing skeleton while the query is initially loading', () => {
	const query = jest.fn(() => ({ isLoading: true }));
	render(
		<KeywordSelect
			onChange={jest.fn()}
			getKeywordsQuery={query as unknown as KeywordSelectProps['getKeywordsQuery']}
		/>,
	);
	expect(screen.getByTestId('Dropdown_Skeleton')).toBeInTheDocument();
});

it('cancels a pending search when an option is selected and reopens the full list', () => {
	jest.useFakeTimers();
	const query = jest.fn(() => ({ data: { data: ['java', 'rust'] } })),
		change = jest.fn();
	render(
		<KeywordSelect
			onChange={change}
			getKeywordsQuery={query as unknown as KeywordSelectProps['getKeywordsQuery']}
		/>,
	);
	const input = screen.getByRole('textbox');
	fireEvent.click(input);
	fireEvent.change(input, { target: { value: 'ja' } });
	fireEvent.click(screen.getByRole('option', { name: 'java' }));
	expect(change).toHaveBeenCalledWith('java');
	expect(input).toHaveValue('');
	act(() => jest.advanceTimersByTime(600));
	expect(query).toHaveBeenLastCalledWith({ limit: 100, title: '' });
	fireEvent.click(input);
	expect(screen.getByRole('option', { name: 'rust' })).toBeInTheDocument();
});
it('clears pending input and notifies once', () => {
	jest.useFakeTimers();
	const query = jest.fn(() => ({ data: { data: ['java'] } })),
		change = jest.fn();
	const { container } = render(
		<KeywordSelect
			onChange={change}
			getKeywordsQuery={query as unknown as KeywordSelectProps['getKeywordsQuery']}
		/>,
	);
	fireEvent.change(screen.getByRole('textbox'), { target: { value: 'jav' } });
	fireEvent.click(container.querySelector('.clear-button')!);
	expect(change).toHaveBeenCalledTimes(1);
	expect(change).toHaveBeenCalledWith(undefined);
	act(() => jest.advanceTimersByTime(600));
	expect(query).toHaveBeenLastCalledWith({ limit: 100, title: '' });
});
it('resets stale search when value changes externally and forwards supported props', () => {
	jest.useFakeTimers();
	const query = jest.fn(() => ({ data: { data: ['java', 'rust'] } })),
		change = jest.fn();
	const hook = query as unknown as KeywordSelectProps['getKeywordsQuery'];
	const { rerender } = render(
		<KeywordSelect
			onChange={change}
			getKeywordsQuery={hook}
			className="custom"
			style={{ marginTop: 7 }}
			width={210}
			size="L"
			id="keywords"
		/>,
	);
	fireEvent.change(screen.getByRole('textbox'), { target: { value: 'jav' } });
	rerender(
		<KeywordSelect
			value="rust"
			onChange={change}
			getKeywordsQuery={hook}
			className="custom"
			style={{ marginTop: 7 }}
			width={210}
			size="L"
			id="keywords"
		/>,
	);
	expect(screen.getByRole('textbox')).toHaveValue('');
	expect(screen.getByTestId('dropdown')).toHaveClass('custom');
	expect(screen.getByTestId('dropdown')).toHaveAttribute('id', 'keywords');
	expect(screen.getByTestId('dropdown')).toHaveStyle({ width: '210px', marginTop: '7px' });
	act(() => jest.advanceTimersByTime(600));
	expect(query).toHaveBeenLastCalledWith({ limit: 100, title: '' });
});
it('does not execute pending query after unmount', () => {
	jest.useFakeTimers();
	const query = jest.fn(() => ({ data: { data: ['java'] } }));
	const { unmount } = render(
		<KeywordSelect
			onChange={jest.fn()}
			getKeywordsQuery={query as unknown as KeywordSelectProps['getKeywordsQuery']}
		/>,
	);
	fireEvent.change(screen.getByRole('textbox'), { target: { value: 'jav' } });
	unmount();
	const calls = query.mock.calls.length;
	act(() => jest.runAllTimers());
	expect(query).toHaveBeenCalledTimes(calls);
});
it('does not activate disabled control', () => {
	const query = jest.fn(() => ({ data: { data: ['java'] } })),
		change = jest.fn();
	render(
		<KeywordSelect
			disabled
			onChange={change}
			getKeywordsQuery={query as unknown as KeywordSelectProps['getKeywordsQuery']}
		/>,
	);
	expect(screen.getByRole('textbox')).toBeDisabled();
	fireEvent.click(screen.getByTestId('dropdown-select'));
	expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
	expect(change).not.toHaveBeenCalled();
});

it('preserves hidden label and selected-value options', () => {
	const query = jest.fn(() => ({ data: { data: ['java'] } }));
	render(
		<KeywordSelect
			value="java"
			showLabel={false}
			showSelected={false}
			onChange={jest.fn()}
			getKeywordsQuery={query as unknown as KeywordSelectProps['getKeywordsQuery']}
		/>,
	);
	expect(screen.queryByText('keyword.label')).not.toBeInTheDocument();
	expect(screen.getByRole('textbox')).toHaveAttribute('placeholder', 'keyword.placeholder');
});
