import { useState } from 'react';

import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

import { getTasksList } from '../../api/getTasks';
import { ChooseTasksDrawer } from './ChooseTasksDrawer';
import type { TaskData } from './ChooseTasksDrawer';

jest.mock('@/shared/config', () => ({
	i18Namespace: { translation: 'translation' },
	Translation: {},
}));
jest.mock('next-intl', () => ({
	useTranslations: () => (key: string, values?: { count: number }) =>
		values ? `${key}:${values.count}` : key,
}));
jest.mock('../../api/getTasks', () => ({ getTasksList: jest.fn() }));
const fetchTasks = jest.mocked(getTasksList);
const response = (items: { id: string; name: string }[], total = 20) =>
	({ data: items, total, page: 1, limit: 10 }) as never;
beforeEach(() => {
	jest.clearAllMocks();
	fetchTasks.mockImplementation(({ page }) =>
		Promise.resolve(
			response(page === 2 ? [{ id: 'b', name: 'Beta' }] : [{ id: 'a', name: 'Alpha' }]),
		),
	);
});

it('selects and removes controlled items while navigating pages and reopening', async () => {
	const Form = () => {
		const [selected, setSelected] = useState<TaskData[]>([]);
		return (
			<ChooseTasksDrawer
				selectedTasks={selected}
				handleSelectTask={(task) => setSelected((value) => [...value, task])}
				handleUnselectTask={(id) => setSelected((value) => value.filter((task) => task.id !== id))}
			/>
		);
	};
	render(<Form />);
	fireEvent.click(screen.getByText('create'));
	fireEvent.click(await screen.findByRole('button', { name: 'Alpha' }));
	expect(screen.getByText('taskChooser.selected:1')).toBeInTheDocument();
	const dialog = screen.getByRole('dialog');
	const page2 = within(dialog).getByRole('button', { name: '2' });
	fireEvent.click(page2);
	fireEvent.click(await screen.findByRole('button', { name: 'Beta' }));
	expect(screen.getByText('taskChooser.selected:2')).toBeInTheDocument();
	fireEvent.click(within(dialog).getByRole('button', { name: 'Закрыть панель' }));
	fireEvent.click(screen.getByText('create'));
	expect(await screen.findByRole('button', { name: 'Beta' })).toHaveAttribute(
		'aria-pressed',
		'true',
	);
	fireEvent.click(screen.getByRole('button', { name: 'Beta' }));
	expect(screen.getByText('taskChooser.selected:1')).toBeInTheDocument();
});

it('debounces search, resets page, and rejects stale responses', async () => {
	let resolveOld!: (result: ReturnType<typeof response>) => void;
	fetchTasks.mockImplementation(({ title }) =>
		title === 'old'
			? new Promise((resolve) => {
					resolveOld = resolve;
				})
			: Promise.resolve(response([{ id: 'b', name: 'Beta' }])),
	);
	render(
		<ChooseTasksDrawer
			selectedTasks={[{ id: 'a', title: 'Alpha' }]}
			handleSelectTask={jest.fn()}
			handleUnselectTask={jest.fn()}
		/>,
	);
	fireEvent.click(screen.getByText('create'));
	const input = screen.getByLabelText('taskChooser.search');
	fireEvent.change(input, { target: { value: 'old' } });
	await waitFor(() => expect(resolveOld).toBeDefined());
	fireEvent.change(input, { target: { value: 'new' } });
	act(() => {
		resolveOld(response([{ id: 'stale', name: 'Stale' }]));
	});
	await waitFor(() =>
		expect(fetchTasks).toHaveBeenCalledWith({ title: 'new', page: 1, limit: 10 }),
	);
	expect(screen.queryByText('Stale')).not.toBeInTheDocument();
	expect(screen.getByText('Alpha')).toBeInTheDocument();
});

it('shows loading, error, empty and keeps externally selected items', async () => {
	fetchTasks.mockRejectedValue(new Error('offline'));
	const view = render(
		<ChooseTasksDrawer
			selectedTasks={[{ id: 'a', title: 'Alpha' }]}
			handleSelectTask={jest.fn()}
			handleUnselectTask={jest.fn()}
		/>,
	);
	fireEvent.click(screen.getByText('create'));
	expect(await screen.findByText('taskChooser.error')).toBeInTheDocument();
	view.rerender(
		<ChooseTasksDrawer
			selectedTasks={[{ id: 'b', title: 'Beta' }]}
			handleSelectTask={jest.fn()}
			handleUnselectTask={jest.fn()}
		/>,
	);
	expect(screen.getByText('Beta')).toBeInTheDocument();
	expect(screen.queryByText('Alpha')).not.toBeInTheDocument();
});

it('exposes loading and empty states without dropping selected tasks', async () => {
	let resolve!: (value: ReturnType<typeof response>) => void;
	fetchTasks.mockImplementation(
		() =>
			new Promise((done) => {
				resolve = done;
			}),
	);
	render(
		<ChooseTasksDrawer
			selectedTasks={[{ id: 'a', title: 'Alpha' }]}
			handleSelectTask={jest.fn()}
			handleUnselectTask={jest.fn()}
		/>,
	);
	fireEvent.click(screen.getByText('create'));
	expect(screen.getByRole('status')).toHaveTextContent('taskChooser.loading');
	await act(async () => {
		resolve(response([], 0));
		await Promise.resolve();
	});
	expect(await screen.findByText('taskChooser.empty')).toBeInTheDocument();
	expect(screen.getByText('Alpha')).toBeInTheDocument();
});

it('cancels a pending search on unmount', () => {
	jest.useFakeTimers();
	fetchTasks.mockImplementation(() => new Promise(() => {}));
	const view = render(
		<ChooseTasksDrawer
			selectedTasks={[]}
			handleSelectTask={jest.fn()}
			handleUnselectTask={jest.fn()}
		/>,
	);
	fireEvent.click(screen.getByText('create'));
	fireEvent.change(screen.getByLabelText('taskChooser.search'), { target: { value: 'later' } });
	view.unmount();
	act(() => {
		jest.advanceTimersByTime(350);
	});
	expect(fetchTasks).not.toHaveBeenCalledWith({ title: 'later', page: 1, limit: 10 });
	jest.useRealTimers();
});

it('works with a React Hook Form field', async () => {
	const { Controller, useForm } = await import('react-hook-form');
	const Form = () => {
		const { control, watch } = useForm({ defaultValues: { tasks: [] as TaskData[] } });
		return (
			<>
				<Controller
					name="tasks"
					control={control}
					render={({ field }) => (
						<ChooseTasksDrawer
							selectedTasks={field.value}
							handleSelectTask={(task) => field.onChange([...field.value, task])}
							handleUnselectTask={(id) =>
								field.onChange(field.value.filter((task) => task.id !== id))
							}
						/>
					)}
				/>
				<output>
					{watch('tasks')
						.map((task) => task.id)
						.join(',')}
				</output>
			</>
		);
	};
	render(<Form />);
	fireEvent.click(screen.getByText('create'));
	fireEvent.click(await screen.findByRole('button', { name: 'Alpha' }));
	expect(screen.getByText('a')).toBeInTheDocument();
});

it('hides an old result while reopening and ignores the closed request', async () => {
	let resolveSecond!: (value: ReturnType<typeof response>) => void;
	fetchTasks.mockResolvedValueOnce(response([{ id: 'a', name: 'Old result' }]));
	fetchTasks.mockImplementationOnce(
		() =>
			new Promise((resolve) => {
				resolveSecond = resolve;
			}),
	);
	render(
		<ChooseTasksDrawer
			selectedTasks={[{ id: 'selected', title: 'Saved' }]}
			handleSelectTask={jest.fn()}
			handleUnselectTask={jest.fn()}
		/>,
	);
	fireEvent.click(screen.getByText('create'));
	await screen.findByRole('button', { name: 'Old result' });
	fireEvent.click(
		within(screen.getByRole('dialog')).getByRole('button', { name: 'Закрыть панель' }),
	);
	fireEvent.click(screen.getByText('create'));
	expect(screen.queryByRole('button', { name: 'Old result' })).not.toBeInTheDocument();
	expect(screen.getByRole('status')).toHaveTextContent('taskChooser.loading');
	expect(screen.getByText('Saved')).toBeInTheDocument();
	fireEvent.click(
		within(screen.getByRole('dialog')).getByRole('button', { name: 'Закрыть панель' }),
	);
	await act(async () => {
		resolveSecond(response([{ id: 'old', name: 'Late' }]));
		await Promise.resolve();
	});
	fetchTasks.mockResolvedValueOnce(response([{ id: 'new', name: 'Fresh' }]));
	fireEvent.click(screen.getByText('create'));
	expect(await screen.findByRole('button', { name: 'Fresh' })).toBeInTheDocument();
	expect(screen.queryByRole('button', { name: 'Late' })).not.toBeInTheDocument();
});

it('does not expose cached items when search returns A → B → A', async () => {
	let resolveAgain!: (value: ReturnType<typeof response>) => void;
	fetchTasks.mockResolvedValueOnce(response([{ id: 'a', name: 'Cached' }]));
	fetchTasks.mockImplementationOnce(
		() =>
			new Promise((resolve) => {
				resolveAgain = resolve;
			}),
	);
	render(
		<ChooseTasksDrawer
			selectedTasks={[]}
			handleSelectTask={jest.fn()}
			handleUnselectTask={jest.fn()}
		/>,
	);
	fireEvent.click(screen.getByText('create'));
	await screen.findByRole('button', { name: 'Cached' });
	const input = screen.getByLabelText('taskChooser.search');
	fireEvent.change(input, { target: { value: 'B' } });
	fireEvent.change(input, { target: { value: '' } });
	await waitFor(() => expect(fetchTasks).toHaveBeenCalledTimes(2));
	expect(screen.queryByRole('button', { name: 'Cached' })).not.toBeInTheDocument();
	expect(screen.getByRole('status')).toBeInTheDocument();
	await act(async () => {
		resolveAgain(response([{ id: 'n', name: 'New' }]));
		await Promise.resolve();
	});
	expect(await screen.findByRole('button', { name: 'New' })).toBeInTheDocument();
});

it('moves to an existing page after total shrinks on reopen', async () => {
	fetchTasks.mockResolvedValueOnce(response([{ id: 'a', name: 'Page one' }], 20));
	fetchTasks.mockResolvedValueOnce(response([{ id: 'b', name: 'Page two' }], 20));
	fetchTasks.mockResolvedValueOnce(response([], 5));
	fetchTasks.mockResolvedValueOnce(response([{ id: 'c', name: 'Remaining' }], 5));
	render(
		<ChooseTasksDrawer
			selectedTasks={[{ id: 'saved', title: 'Saved' }]}
			handleSelectTask={jest.fn()}
			handleUnselectTask={jest.fn()}
		/>,
	);
	fireEvent.click(screen.getByText('create'));
	await screen.findByRole('button', { name: 'Page one' });
	fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: '2' }));
	await screen.findByRole('button', { name: 'Page two' });
	fireEvent.click(
		within(screen.getByRole('dialog')).getByRole('button', { name: 'Закрыть панель' }),
	);
	fireEvent.click(screen.getByText('create'));
	expect(await screen.findByRole('button', { name: 'Remaining' })).toBeInTheDocument();
	expect(fetchTasks).toHaveBeenLastCalledWith({ title: '', page: 1, limit: 10 });
	expect(screen.queryByText('taskChooser.empty')).not.toBeInTheDocument();
	expect(screen.getByText('Saved')).toBeInTheDocument();
});

it('hides a previously loaded page while returning to it', async () => {
	let resolvePage!: (value: ReturnType<typeof response>) => void;
	fetchTasks.mockResolvedValueOnce(response([{ id: 'a', name: 'Old page one' }], 20));
	fetchTasks.mockResolvedValueOnce(response([{ id: 'b', name: 'Page two' }], 20));
	fetchTasks.mockImplementationOnce(
		() =>
			new Promise((resolve) => {
				resolvePage = resolve;
			}),
	);
	render(
		<ChooseTasksDrawer
			selectedTasks={[]}
			handleSelectTask={jest.fn()}
			handleUnselectTask={jest.fn()}
		/>,
	);
	fireEvent.click(screen.getByText('create'));
	await screen.findByRole('button', { name: 'Old page one' });
	fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: '2' }));
	await screen.findByRole('button', { name: 'Page two' });
	fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: '1' }));
	expect(screen.queryByRole('button', { name: 'Old page one' })).not.toBeInTheDocument();
	expect(screen.getByRole('status')).toBeInTheDocument();
	await act(async () => {
		resolvePage(response([{ id: 'n', name: 'Refreshed page one' }], 20));
		await Promise.resolve();
	});
	expect(await screen.findByRole('button', { name: 'Refreshed page one' })).toBeInTheDocument();
});

it('returns to page one before showing empty when the catalogue becomes empty', async () => {
	fetchTasks.mockResolvedValueOnce(response([{ id: 'a', name: 'Page one' }], 20));
	fetchTasks.mockResolvedValueOnce(response([{ id: 'b', name: 'Page two' }], 20));
	fetchTasks.mockResolvedValueOnce(response([], 0));
	fetchTasks.mockResolvedValueOnce(response([], 0));
	render(
		<ChooseTasksDrawer
			selectedTasks={[{ id: 's', title: 'Saved' }]}
			handleSelectTask={jest.fn()}
			handleUnselectTask={jest.fn()}
		/>,
	);
	fireEvent.click(screen.getByText('create'));
	await screen.findByRole('button', { name: 'Page one' });
	fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: '2' }));
	await screen.findByRole('button', { name: 'Page two' });
	fireEvent.click(
		within(screen.getByRole('dialog')).getByRole('button', { name: 'Закрыть панель' }),
	);
	fireEvent.click(screen.getByText('create'));
	expect(await screen.findByText('taskChooser.empty')).toBeInTheDocument();
	expect(fetchTasks).toHaveBeenLastCalledWith({ title: '', page: 1, limit: 10 });
	expect(screen.getByText('Saved')).toBeInTheDocument();
});

it('replaces an old error with loading on reopen', async () => {
	let resolve!: (value: ReturnType<typeof response>) => void;
	fetchTasks.mockRejectedValueOnce(new Error('offline')).mockImplementationOnce(
		() =>
			new Promise((done) => {
				resolve = done;
			}),
	);
	render(
		<ChooseTasksDrawer
			selectedTasks={[]}
			handleSelectTask={jest.fn()}
			handleUnselectTask={jest.fn()}
		/>,
	);
	fireEvent.click(screen.getByText('create'));
	await screen.findByText('taskChooser.error');
	fireEvent.click(
		within(screen.getByRole('dialog')).getByRole('button', { name: 'Закрыть панель' }),
	);
	fireEvent.click(screen.getByText('create'));
	expect(screen.queryByText('taskChooser.error')).not.toBeInTheDocument();
	expect(screen.getByRole('status')).toBeInTheDocument();
	await act(async () => {
		resolve(response([], 0));
		await Promise.resolve();
	});
	await screen.findByText('taskChooser.empty');
});
