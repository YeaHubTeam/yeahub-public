import { useState } from 'react';

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { CollectionSelect } from './CollectionSelect';
import type { CollectionSelectAction } from './CollectionSelect';

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
const ready = (items: { id: string; label: string }[]) => ({ status: 'success' as const, items });

it('selects and preserves controlled value and label across a search', async () => {
	const read: CollectionSelectAction = jest.fn((input) =>
		Promise.resolve(
			ready(
				'id' in input ? [{ id: input.id, label: 'Frontend' }] : [{ id: '1', label: 'Frontend' }],
			),
		),
	);
	const onChange = jest.fn();
	const Form = () => {
		const [value, setValue] = useState('');
		return (
			<CollectionSelect
				value={value}
				onChange={(next) => {
					onChange(next);
					setValue(next);
				}}
				read={read}
			/>
		);
	};
	render(<Form />);
	const input = screen.getByRole('textbox');
	fireEvent.click(input);
	fireEvent.click(await screen.findByText('Frontend'));
	await waitFor(() => expect(input).toHaveValue('Frontend'));
	expect(onChange).toHaveBeenLastCalledWith('1');
	fireEvent.change(input, { target: { value: 'description match' } });
	await waitFor(() => expect(read).toHaveBeenCalledWith({ search: 'description match' }));
	expect(onChange).toHaveBeenCalledTimes(1);
});

it('shows externally updated id and does not change it on errors or while disabled', async () => {
	const read: CollectionSelectAction = (input) =>
		Promise.resolve(
			'id' in input && input.id === '2'
				? ready([{ id: '2', label: 'Backend' }])
				: { status: 'error' },
		);
	const change = jest.fn();
	const view = render(<CollectionSelect value="1" onChange={change} disabled read={read} />);
	view.rerender(<CollectionSelect value="2" onChange={change} disabled read={read} />);
	await waitFor(() => expect(screen.getByRole('textbox')).toHaveValue('Backend'));
	expect(screen.getByRole('textbox')).toBeDisabled();
	expect(change).not.toHaveBeenCalled();
});

it('retains the selected label when a subsequent search fails', async () => {
	const read: CollectionSelectAction = (input) =>
		Promise.resolve(
			'id' in input
				? ready([{ id: input.id, label: 'Selected' }])
				: input.search
					? { status: 'error' }
					: ready([]),
		);
	const onChange = jest.fn();
	const view = render(<CollectionSelect value="1" onChange={onChange} read={read} />);
	const input = screen.getByRole('textbox');
	await waitFor(() => expect(input).toHaveValue('Selected'));
	fireEvent.change(input, { target: { value: 'missing' } });
	await screen.findByRole('alert');
	expect(onChange).not.toHaveBeenCalled();
	view.rerender(<CollectionSelect value="1" onChange={onChange} disabled read={read} />);
	expect(onChange).not.toHaveBeenCalled();
});

it('works as a controlled field in React Hook Form', async () => {
	const { Controller, useForm } = await import('react-hook-form');
	const read: CollectionSelectAction = () =>
		Promise.resolve(ready([{ id: '1', label: 'Frontend' }]));
	const Form = () => {
		const { control, watch } = useForm({ defaultValues: { selected: '' } });
		return (
			<>
				<Controller
					name="selected"
					control={control}
					render={({ field }) => (
						<CollectionSelect value={field.value} onChange={field.onChange} read={read} />
					)}
				/>
				<output>{watch('selected')}</output>
			</>
		);
	};
	render(<Form />);
	fireEvent.click(screen.getByRole('textbox'));
	fireEvent.click(await screen.findByText('Frontend'));
	expect(screen.getByText('1')).toBeInTheDocument();
	await act(async () => {
		await Promise.resolve();
	});
});

it('keeps server matches whose labels do not contain the search text', async () => {
	const read: CollectionSelectAction = (input) =>
		Promise.resolve(
			ready(
				'search' in input && input.search === 'description' ? [{ id: '1', label: 'Frontend' }] : [],
			),
		);
	render(<CollectionSelect value="" onChange={jest.fn()} read={read} />);
	const input = screen.getByRole('textbox');
	fireEvent.click(input);
	fireEvent.change(input, { target: { value: 'description' } });
	expect(await screen.findByText('Frontend')).toBeInTheDocument();
});

it('clears only search and restores the selected collection label', async () => {
	const change = jest.fn();
	const read: CollectionSelectAction = (request) =>
		Promise.resolve(ready('id' in request ? [{ id: '1', label: 'Selected' }] : []));
	render(
		<CollectionSelect
			value="1"
			onChange={change}
			read={read}
			className="custom-collection"
			prefix={<span>collection-prefix</span>}
		/>,
	);
	const input = screen.getByRole('textbox');
	await waitFor(() => expect(input).toHaveValue('Selected'));
	expect(screen.getByTestId('dropdown')).toHaveClass('custom-collection');
	expect(screen.getByText('collection-prefix')).toBeInTheDocument();
	fireEvent.change(input, { target: { value: 'query' } });
	fireEvent.click(screen.getByTestId('dropdown').querySelector('[class*="clear-button"]')!);
	expect(input).toHaveValue('Selected');
	expect(change).not.toHaveBeenCalled();
	await act(async () => {
		await Promise.resolve();
	});
});

it('shows lookup failure without hiding successful search and ignores stale failure', async () => {
	let rejectOld!: (error: Error) => void;
	const read: CollectionSelectAction = (request) =>
		'search' in request
			? Promise.resolve(ready([{ id: '2', label: 'Backend' }]))
			: request.id === '1'
				? new Promise((_, reject) => {
						rejectOld = reject;
					})
				: Promise.resolve(ready([{ id: '2', label: 'Backend' }]));
	const view = render(<CollectionSelect value="1" onChange={jest.fn()} read={read} />);
	expect(screen.getByText('selectors.selectedLoading')).toBeInTheDocument();
	fireEvent.click(screen.getByRole('textbox'));
	expect(await screen.findByText('Backend')).toBeInTheDocument();
	view.rerender(<CollectionSelect value="2" onChange={jest.fn()} read={read} />);
	await waitFor(() => expect(screen.getByRole('textbox')).toHaveValue('Backend'));
	act(() => rejectOld(new Error('private')));
	await act(async () => {
		await Promise.resolve();
	});
	expect(screen.queryByText('selectors.selectedError')).not.toBeInTheDocument();
});

it('shows selected lookup error and preserves the ID when search succeeds', async () => {
	const read: CollectionSelectAction = (request) =>
		Promise.resolve(
			'id' in request ? { status: 'forbidden' } : ready([{ id: '2', label: 'Backend' }]),
		);
	const change = jest.fn();
	render(<CollectionSelect value="1" onChange={change} read={read} />);
	expect(await screen.findByText('selectors.selectedError')).toBeInTheDocument();
	expect(screen.getByRole('textbox')).toHaveValue('1');
	fireEvent.click(screen.getByRole('textbox'));
	expect(await screen.findByText('Backend')).toBeInTheDocument();
	expect(change).not.toHaveBeenCalled();
});

it('retains a label recovered by search and clears the obsolete lookup error', async () => {
	const read: CollectionSelectAction = (request) =>
		Promise.resolve(
			'id' in request
				? { status: 'error' }
				: ready(request.search === 'recover' ? [{ id: '1', label: 'Recovered' }] : []),
		);
	const change = jest.fn();
	render(<CollectionSelect value="1" onChange={change} read={read} />);
	await screen.findByText('selectors.selectedError');
	const input = screen.getByRole('textbox');
	fireEvent.change(input, { target: { value: 'recover' } });
	await waitFor(() =>
		expect(screen.queryByText('selectors.selectedError')).not.toBeInTheDocument(),
	);
	fireEvent.click(screen.getByTestId('dropdown').querySelector('[class*="clear-button"]')!);
	expect(input).toHaveValue('Recovered');
	expect(change).not.toHaveBeenCalled();
});
