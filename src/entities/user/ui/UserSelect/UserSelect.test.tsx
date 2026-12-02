import { useState } from 'react';

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { UserSelect } from './UserSelect';
import type { UserSelectAction } from './UserSelect';

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
const alice = { id: '550e8400-e29b-41d4-a716-446655440000', label: 'Alice' };
const bob = { id: '550e8400-e29b-41d4-a716-446655440001', label: 'Bob' };
const success = (items: (typeof alice)[]) => ({ status: 'success' as const, items });

it('selects, keeps the label through search and clears the controlled value', async () => {
	const read: UserSelectAction = jest.fn((input) =>
		Promise.resolve(success('id' in input ? [alice] : [alice, bob])),
	);
	const changed = jest.fn();
	const Form = () => {
		const [value, setValue] = useState<string>();
		return (
			<UserSelect
				value={value}
				onChange={(next) => {
					changed(next);
					setValue(next);
				}}
				read={read}
			/>
		);
	};
	render(<Form />);
	const input = screen.getByRole('textbox');
	fireEvent.click(input);
	fireEvent.click(await screen.findByText('Alice'));
	await waitFor(() => expect(input).toHaveValue('Alice'));
	expect(changed).toHaveBeenLastCalledWith(alice.id);
	fireEvent.change(input, { target: { value: 'Bob' } });
	await waitFor(() => expect(read).toHaveBeenCalledWith({ search: 'Bob' }));
	expect(changed).toHaveBeenCalledTimes(1);
	fireEvent.click(screen.getByTestId('dropdown').querySelector('[class*="clear-button"]')!);
	expect(changed).toHaveBeenLastCalledWith(undefined);
});

it('uses id lookup for external values and ignores a stale lookup', async () => {
	let resolveAlice!: (value: ReturnType<typeof success>) => void;
	const read: UserSelectAction = (input) =>
		'id' in input && input.id === alice.id
			? new Promise((resolve) => {
					resolveAlice = resolve;
				})
			: Promise.resolve(success('id' in input ? [bob] : []));
	const view = render(<UserSelect value={alice.id} onChange={jest.fn()} read={read} />);
	view.rerender(<UserSelect value={bob.id} onChange={jest.fn()} read={read} />);
	await waitFor(() => expect(screen.getByRole('textbox')).toHaveValue('Bob'));
	act(() => {
		resolveAlice(success([alice]));
	});
	expect(screen.getByRole('textbox')).toHaveValue('Bob');
});

it('does not change disabled selection and keeps the selected id when reads fail', async () => {
	const onChange = jest.fn();
	const read: UserSelectAction = () => Promise.resolve({ status: 'forbidden' });
	render(<UserSelect value={alice.id} onChange={onChange} disabled read={read} />);
	expect(screen.getByRole('textbox')).toBeDisabled();
	await screen.findByText('selectors.selectedError');
	expect(screen.getByRole('textbox')).toHaveValue(alice.id);
	expect(onChange).not.toHaveBeenCalled();
});

it('ignores a stale search response after a newer query', async () => {
	let resolveOld!: (result: ReturnType<typeof success>) => void;
	const read: UserSelectAction = (input) => {
		if ('id' in input) return Promise.resolve(success([]));
		if (input.search === 'old')
			return new Promise((resolve) => {
				resolveOld = resolve;
			});
		return Promise.resolve(success(input.search === 'new' ? [bob] : []));
	};
	render(<UserSelect onChange={jest.fn()} read={read} />);
	const input = screen.getByRole('textbox');
	fireEvent.click(input);
	fireEvent.change(input, { target: { value: 'old' } });
	await waitFor(() => expect(resolveOld).toBeDefined());
	fireEvent.change(input, { target: { value: 'new' } });
	act(() => {
		resolveOld(success([alice]));
	});
	expect(screen.queryByText('Alice')).not.toBeInTheDocument();
	await screen.findByText('Bob');
});

it('cancels the pending debounce on unmount', () => {
	jest.useFakeTimers();
	const read: UserSelectAction = jest.fn(() => Promise.resolve(success([])));
	const view = render(<UserSelect onChange={jest.fn()} read={read} />);
	fireEvent.change(screen.getByRole('textbox'), { target: { value: 'later' } });
	view.unmount();
	act(() => {
		jest.advanceTimersByTime(600);
	});
	expect(read).not.toHaveBeenCalledWith({ search: 'later' });
	jest.useRealTimers();
});

it.each([false, true])(
	'discards previous search after external changes (sync=%s)',
	async (sync) => {
		const read: UserSelectAction = (request) =>
			Promise.resolve(
				success('id' in request ? [request.id === alice.id ? alice : bob] : [alice, bob]),
			);
		const view = render(
			<UserSelect
				value={alice.id}
				onChange={jest.fn()}
				read={read}
				syncSearchValueWithSelected={sync}
			/>,
		);
		const input = screen.getByRole('textbox');
		await waitFor(() => expect(input).toHaveValue('Alice'));
		fireEvent.change(input, { target: { value: 'old search' } });
		view.rerender(
			<UserSelect
				value={bob.id}
				onChange={jest.fn()}
				read={read}
				syncSearchValueWithSelected={sync}
			/>,
		);
		await waitFor(() => expect(input).toHaveValue('Bob'));
		view.rerender(
			<UserSelect
				value={alice.id}
				onChange={jest.fn()}
				read={read}
				syncSearchValueWithSelected={sync}
			/>,
		);
		await waitFor(() => expect(input).toHaveValue('Alice'));
		view.rerender(
			<UserSelect
				value={undefined}
				onChange={jest.fn()}
				read={read}
				syncSearchValueWithSelected={sync}
			/>,
		);
		expect(input).toHaveValue('');
	},
);

it('reports selected lookup error independently of a successful search and clears it on new selection', async () => {
	let rejectAlice!: (error: Error) => void;
	const read: UserSelectAction = (request) =>
		'search' in request
			? Promise.resolve(success([bob]))
			: request.id === alice.id
				? new Promise((_, reject) => {
						rejectAlice = reject;
					})
				: Promise.resolve(success([bob]));
	const change = jest.fn();
	const view = render(
		<UserSelect
			value={alice.id}
			onChange={change}
			read={read}
			className="custom-user"
			prefix={<span>user-prefix</span>}
		/>,
	);
	expect(screen.getByText('selectors.selectedLoading')).toBeInTheDocument();
	expect(screen.getByTestId('dropdown')).toHaveClass('custom-user');
	expect(screen.getByText('user-prefix')).toBeInTheDocument();
	fireEvent.click(screen.getByRole('textbox'));
	expect(await screen.findByText('Bob')).toBeInTheDocument();
	act(() => rejectAlice(new Error('private')));
	expect(await screen.findByText('selectors.selectedError')).toBeInTheDocument();
	expect(screen.getByRole('textbox')).toHaveValue(alice.id);
	view.rerender(<UserSelect value={bob.id} onChange={change} read={read} />);
	await waitFor(() => expect(screen.getByRole('textbox')).toHaveValue('Bob'));
	expect(screen.queryByText('selectors.selectedError')).not.toBeInTheDocument();
});

it('ignores a stale failed user lookup', async () => {
	let rejectOld!: (error: Error) => void;
	const read: UserSelectAction = (request) =>
		'id' in request && request.id === alice.id
			? new Promise((_, reject) => {
					rejectOld = reject;
				})
			: Promise.resolve(success('id' in request ? [bob] : []));
	const view = render(<UserSelect value={alice.id} onChange={jest.fn()} read={read} />);
	view.rerender(<UserSelect value={bob.id} onChange={jest.fn()} read={read} />);
	await waitFor(() => expect(screen.getByRole('textbox')).toHaveValue('Bob'));
	act(() => rejectOld(new Error('private')));
	await act(async () => {
		await Promise.resolve();
	});
	expect(screen.queryByText('selectors.selectedError')).not.toBeInTheDocument();
});

it.each([false, true])('updates search from selected lookup only in sync mode %s', async (sync) => {
	let resolveLookup!: (result: ReturnType<typeof success>) => void;
	const read: UserSelectAction = (request) =>
		'id' in request
			? new Promise((resolve) => {
					resolveLookup = resolve;
				})
			: Promise.resolve(success([]));
	render(
		<UserSelect
			value={alice.id}
			onChange={jest.fn()}
			read={read}
			syncSearchValueWithSelected={sync}
		/>,
	);
	const input = screen.getByRole('textbox');
	fireEvent.change(input, { target: { value: 'typing' } });
	await act(async () => {
		resolveLookup(success([alice]));
		await Promise.resolve();
	});
	expect(input).toHaveValue(sync ? 'Alice' : 'typing');
});
