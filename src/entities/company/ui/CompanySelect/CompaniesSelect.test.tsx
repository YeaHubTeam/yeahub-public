import { useState } from 'react';

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { useCompanies } from '../../model/hooks/useCompanies';
import { CompaniesSelect } from './CompaniesSelect';

jest.mock('@/shared/config', () => ({
	i18Namespace: { company: 'company' },
	Companies: { SELECT_CHOOSE: 'choose', SELECT_SELECTED: 'selected' },
}));
jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('../../model/hooks/useCompanies', () => ({ useCompanies: jest.fn() }));

beforeEach(() => {
	jest.mocked(useCompanies).mockReturnValue({
		data: {
			data: [{ id: 'one', title: 'Alpha', legalName: 'Unique legal name' }],
			limit: 100,
			page: 1,
			total: 1,
		},
		loading: false,
		error: null,
	});
});

test('server search uses backend query and retains matches on legal name', () => {
	jest.useFakeTimers({ doNotFake: ['queueMicrotask'] });
	try {
		const onChange = jest.fn();
		render(<CompaniesSelect value={undefined} onChange={onChange} serverSearch />);
		fireEvent.click(screen.getByTestId('dropdown-select'));
		fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Unique' } });
		act(() => {
			jest.advanceTimersByTime(300);
		});
		expect(useCompanies).toHaveBeenLastCalledWith({
			limit: 100,
			titleOrLegalNameOrDescriptionSearch: 'Unique',
		});
		expect(screen.getByRole('option', { name: 'Alpha' })).toBeInTheDocument();
		fireEvent.click(screen.getByRole('option', { name: 'Alpha' }));
		expect(onChange).toHaveBeenCalledWith('one');
	} finally {
		jest.useRealTimers();
	}
});

test('default mode keeps existing local title filter and request', () => {
	render(<CompaniesSelect value={undefined} onChange={jest.fn()} />);
	fireEvent.click(screen.getByTestId('dropdown-select'));
	fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Unique' } });
	expect(useCompanies).toHaveBeenLastCalledWith({ limit: 100 });
	expect(screen.queryByRole('option', { name: 'Alpha' })).not.toBeInTheDocument();
});

test('server mode exposes loading and errors without changing the selected value', () => {
	const onChange = jest.fn();
	jest.mocked(useCompanies).mockReturnValueOnce({ data: null, loading: true, error: null });
	const { rerender } = render(<CompaniesSelect value="one" onChange={onChange} serverSearch />);
	expect(screen.getByTestId('dropdown')).toHaveAttribute('aria-busy', 'true');
	jest
		.mocked(useCompanies)
		.mockReturnValue({ data: null, loading: false, error: new Error('offline') });
	rerender(<CompaniesSelect value="one" onChange={onChange} serverSearch />);
	expect(screen.getByRole('alert')).toHaveTextContent('select.error');
	expect(onChange).not.toHaveBeenCalled();
});

test('keeps selected company labels through query results, loading and error', async () => {
	const onChange = jest.fn();
	const { rerender } = render(<CompaniesSelect value={['one']} onChange={onChange} hasMultiple />);
	await screen.findByText('Alpha');
	await act(async () => {
		await Promise.resolve();
	});
	jest.mocked(useCompanies).mockReturnValue({
		data: { data: [], limit: 100, page: 1, total: 0 },
		loading: false,
		error: null,
	});
	rerender(<CompaniesSelect value={['one']} onChange={onChange} hasMultiple />);
	expect(screen.getByText('Alpha')).toBeInTheDocument();
	jest.mocked(useCompanies).mockReturnValue({ data: null, loading: true, error: null });
	rerender(<CompaniesSelect value={['one']} onChange={onChange} hasMultiple />);
	expect(screen.getByText('Alpha')).toBeInTheDocument();
	jest
		.mocked(useCompanies)
		.mockReturnValue({ data: null, loading: false, error: new Error('offline') });
	rerender(<CompaniesSelect value={['one']} onChange={onChange} hasMultiple />);
	expect(screen.getByText('Alpha')).toBeInTheDocument();
	expect(onChange).not.toHaveBeenCalled();
});

test('single mode retains a known selected label after results disappear', async () => {
	const onChange = jest.fn();
	const { rerender } = render(<CompaniesSelect value="one" onChange={onChange} serverSearch />);
	await waitFor(() => expect(screen.getByRole('textbox')).toHaveValue('Alpha'));
	const emptyResult = {
		data: { data: [], limit: 100, page: 1, total: 0 },
		loading: false,
		error: null,
	};
	jest.mocked(useCompanies).mockReturnValue(emptyResult);
	rerender(<CompaniesSelect value="one" onChange={onChange} serverSearch />);
	expect(screen.getByRole('textbox')).toHaveValue('Alpha');
	expect(onChange).not.toHaveBeenCalled();
});

test('multiple server search accumulates selections from different results and clears input', () => {
	jest.useFakeTimers({ doNotFake: ['queueMicrotask'] });
	const one = { id: 'one', title: 'Alpha', legalName: 'Legal one' };
	const two = { id: 'two', title: 'Beta', legalName: 'Legal two' };
	jest.mocked(useCompanies).mockImplementation((params) => {
		const query = params.titleOrLegalNameOrDescriptionSearch ?? '';
		const rows = [one, two].filter((item) =>
			`${item.title} ${item.legalName}`.toLowerCase().includes(query.toLowerCase()),
		);
		return {
			data: { data: rows, limit: 100, page: 1, total: rows.length },
			loading: false,
			error: null,
		};
	});
	const Form = () => {
		const [value, setValue] = useState<string | string[] | undefined>([]);
		return (
			<>
				<CompaniesSelect value={value} onChange={setValue} serverSearch hasMultiple />
				<output aria-label="selected">{JSON.stringify(value)}</output>
			</>
		);
	};
	try {
		render(<Form />);
		fireEvent.click(screen.getByTestId('dropdown-select'));
		fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Legal one' } });
		act(() => {
			jest.advanceTimersByTime(300);
		});
		expect(screen.getByRole('option', { name: 'Alpha' })).toBeInTheDocument();
		fireEvent.click(screen.getByRole('option', { name: 'Alpha' }));
		expect(screen.getByRole('textbox')).toHaveValue('');
		expect(screen.getByLabelText('selected')).toHaveTextContent('["one"]');
		fireEvent.click(screen.getByTestId('dropdown-select'));
		fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Legal two' } });
		act(() => {
			jest.advanceTimersByTime(300);
		});
		fireEvent.click(screen.getByRole('option', { name: 'Beta' }));
		expect(screen.getByLabelText('selected')).toHaveTextContent('["one","two"]');
		expect(screen.getByText('Alpha')).toBeInTheDocument();
		expect(screen.getByText('Beta')).toBeInTheDocument();
		fireEvent.click(screen.getAllByLabelText('delete')[0]);
		expect(screen.getByLabelText('selected')).toHaveTextContent('["two"]');
	} finally {
		jest.useRealTimers();
	}
});

test('server multiple retains selected ids in loading and error and stays disabled', async () => {
	const onChange = jest.fn();
	const { rerender } = render(
		<CompaniesSelect value={['one']} onChange={onChange} hasMultiple serverSearch />,
	);
	await screen.findByText('Alpha');
	await act(async () => {
		await Promise.resolve();
	});
	jest.mocked(useCompanies).mockReturnValue({ data: null, loading: true, error: null });
	rerender(<CompaniesSelect value={['one']} onChange={onChange} hasMultiple serverSearch />);
	expect(screen.getByText('Alpha')).toBeInTheDocument();
	expect(screen.getByTestId('dropdown')).toHaveAttribute('aria-busy', 'true');
	jest
		.mocked(useCompanies)
		.mockReturnValue({ data: null, loading: false, error: new Error('offline') });
	rerender(
		<CompaniesSelect value={['one']} onChange={onChange} hasMultiple serverSearch disabled />,
	);
	expect(screen.getByText('Alpha')).toBeInTheDocument();
	expect(screen.getByRole('alert')).toHaveTextContent('select.error');
	fireEvent.click(screen.getByLabelText('delete'));
	expect(onChange).not.toHaveBeenCalled();
});

test('unmount cancels an outstanding server-search debounce', () => {
	jest.useFakeTimers();
	try {
		const { unmount } = render(
			<CompaniesSelect value={[]} onChange={jest.fn()} hasMultiple serverSearch />,
		);
		fireEvent.change(screen.getByRole('textbox'), { target: { value: 'later' } });
		const calls = jest.mocked(useCompanies).mock.calls.length;
		unmount();
		act(() => {
			jest.advanceTimersByTime(300);
		});
		expect(jest.mocked(useCompanies).mock.calls.length).toBe(calls);
	} finally {
		jest.useRealTimers();
	}
});

test('server multiple follows externally updated values and excludes selected options', async () => {
	jest.mocked(useCompanies).mockReturnValue({
		data: {
			data: [
				{ id: 'one', title: 'Alpha' },
				{ id: 'two', title: 'Beta' },
			],
			limit: 100,
			page: 1,
			total: 2,
		},
		loading: false,
		error: null,
	});
	const onChange = jest.fn();
	const { rerender } = render(
		<CompaniesSelect value={['one']} onChange={onChange} hasMultiple serverSearch />,
	);
	await screen.findByText('Alpha');
	fireEvent.click(screen.getByTestId('dropdown-select'));
	expect(screen.queryByRole('option', { name: 'Alpha' })).not.toBeInTheDocument();
	expect(screen.getByRole('option', { name: 'Beta' })).toBeInTheDocument();
	rerender(<CompaniesSelect value={['two']} onChange={onChange} hasMultiple serverSearch />);
	await act(async () => {
		await Promise.resolve();
	});
	expect(screen.getByText('Beta')).toBeInTheDocument();
	expect(screen.queryByRole('option', { name: 'Beta' })).not.toBeInTheDocument();
	expect(onChange).not.toHaveBeenCalled();
});
