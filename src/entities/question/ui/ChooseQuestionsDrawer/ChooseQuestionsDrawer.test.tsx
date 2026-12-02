import { useState } from 'react';

import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

import type {
	ChooseQuestion,
	ChooseQuestionsInput,
	ReadChooseQuestions,
} from '../../model/types/chooseQuestions';
import { ChooseQuestionsDrawer } from './ChooseQuestionsDrawer';

jest.mock('@/shared/config', () => ({
	i18Namespace: { translation: 'translation' },
	Translation: {},
}));
jest.mock('next-intl', () => ({
	useTranslations: () => (key: string, values?: { count: number }) =>
		values ? `${key}:${values.count}` : key,
}));
const readSpecializations = () =>
	Promise.resolve([
		{ id: 1, title: 'Frontend' },
		{ id: 2, title: 'Backend' },
	]);

const result = (data: ChooseQuestion[], page = 1, total = 20) => ({
	status: 'success' as const,
	data,
	page,
	limit: 10 as const,
	total,
});
const read: ReadChooseQuestions = jest.fn((input: ChooseQuestionsInput) =>
	Promise.resolve(
		result(
			[
				{
					id: input.specializationId === 2 ? 20 : input.page === 2 ? 11 : 1,
					title:
						input.specializationId === 2
							? 'Backend question'
							: input.page === 2
								? 'Page two'
								: 'Frontend question',
				},
			],
			input.page,
		),
	),
);
beforeEach(() => jest.clearAllMocks());
it('requires one allowed specialization and preserves choices across pages and specializations', async () => {
	const Form = () => {
		const [selected, setSelected] = useState<ChooseQuestion[]>([]);
		return (
			<ChooseQuestionsDrawer
				readSpecializations={readSpecializations}
				specializations={[1, 2]}
				selectedQuestions={selected}
				handleSelectQuestion={(item) => setSelected((prev) => [...prev, item])}
				handleUnselectQuestion={(id) =>
					setSelected((prev) => prev.filter((item) => item.id !== id))
				}
				read={read}
			/>
		);
	};
	render(<Form />);
	fireEvent.click(screen.getByText('create'));
	expect(screen.getAllByText('questionChooser.chooseSpecialization').length).toBeGreaterThan(0);
	expect(read).not.toHaveBeenCalled();
	fireEvent.click(screen.getByTestId('dropdown-select'));
	fireEvent.click(await screen.findByRole('option', { name: 'Frontend' }));
	fireEvent.click(await screen.findByRole('button', { name: 'Frontend question' }));
	expect(screen.getByText('questionChooser.selected:1')).toBeInTheDocument();
	fireEvent.click(screen.getByRole('button', { name: 'Frontend question' }));
	expect(screen.getByText('questionChooser.selected:0')).toBeInTheDocument();
	fireEvent.click(screen.getByRole('button', { name: 'Frontend question' }));
	expect(screen.getByText('questionChooser.selected:1')).toBeInTheDocument();
	fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: '2' }));
	fireEvent.click(await screen.findByRole('button', { name: 'Page two' }));
	expect(screen.getByText('questionChooser.selected:2')).toBeInTheDocument();
	fireEvent.click(screen.getByText('Frontend'));
	fireEvent.click(screen.getByRole('option', { name: 'Backend' }));
	fireEvent.click(await screen.findByRole('button', { name: 'Backend question' }));
	expect(screen.getByText('questionChooser.selected:3')).toBeInTheDocument();
	expect(read).toHaveBeenLastCalledWith({ title: '', page: 1, limit: 10, specializationId: 2 });
	fireEvent.click(
		within(screen.getByRole('dialog')).getByRole('button', { name: 'Закрыть панель' }),
	);
	fireEvent.click(screen.getByText('create'));
	expect(screen.getByText('questionChooser.selected:3')).toBeInTheDocument();
	await act(async () => {
		await Promise.resolve();
	});
});
it('never searches outside the allowed specializations after external change', async () => {
	const view = render(
		<ChooseQuestionsDrawer
			readSpecializations={readSpecializations}
			specializations={[1, 2]}
			selectedQuestions={[]}
			handleSelectQuestion={jest.fn()}
			handleUnselectQuestion={jest.fn()}
			read={read}
		/>,
	);
	fireEvent.click(screen.getByText('create'));
	fireEvent.click(screen.getByTestId('dropdown-select'));
	fireEvent.click(await screen.findByRole('option', { name: 'Frontend' }));
	await screen.findByRole('button', { name: 'Frontend question' });
	jest.mocked(read).mockClear();
	view.rerender(
		<ChooseQuestionsDrawer
			readSpecializations={readSpecializations}
			specializations={[2]}
			selectedQuestions={[]}
			handleSelectQuestion={jest.fn()}
			handleUnselectQuestion={jest.fn()}
			read={read}
		/>,
	);
	await act(async () => {
		await Promise.resolve();
	});
	expect(read).not.toHaveBeenCalled();
	expect(screen.getAllByText('questionChooser.chooseSpecialization').length).toBeGreaterThan(0);
});
it('ignores stale requests after changing search and keeps controlled selection', async () => {
	let resolveOld!: (value: ReturnType<typeof result>) => void;
	const load: ReadChooseQuestions = (input) =>
		input.title === 'old'
			? new Promise((resolve) => {
					resolveOld = resolve;
				})
			: Promise.resolve(result([], input.page, 0));
	render(
		<ChooseQuestionsDrawer
			readSpecializations={readSpecializations}
			selectedQuestions={[{ id: 9, title: 'Selected' }]}
			handleSelectQuestion={jest.fn()}
			handleUnselectQuestion={jest.fn()}
			read={load}
		/>,
	);
	fireEvent.click(screen.getByText('create'));
	const input = screen.getByLabelText('questionChooser.search');
	fireEvent.change(input, { target: { value: 'old' } });
	await waitFor(() => expect(resolveOld).toBeDefined());
	fireEvent.change(input, { target: { value: 'new' } });
	act(() => resolveOld(result([{ id: 4, title: 'Stale' }])));
	expect(screen.queryByText('Stale')).not.toBeInTheDocument();
	expect(screen.getByText('Selected')).toBeInTheDocument();
	await screen.findByText('questionChooser.empty');
});

it('displays errors and keeps externally updated selected questions', async () => {
	const failed: ReadChooseQuestions = () => Promise.resolve({ status: 'error' });
	const view = render(
		<ChooseQuestionsDrawer
			readSpecializations={readSpecializations}
			selectedQuestions={[{ id: 1, title: 'First' }]}
			handleSelectQuestion={jest.fn()}
			handleUnselectQuestion={jest.fn()}
			read={failed}
		/>,
	);
	fireEvent.click(screen.getByText('create'));
	expect(await screen.findByText('questionChooser.error')).toBeInTheDocument();
	view.rerender(
		<ChooseQuestionsDrawer
			readSpecializations={readSpecializations}
			selectedQuestions={[{ id: 2, title: 'Updated' }]}
			handleSelectQuestion={jest.fn()}
			handleUnselectQuestion={jest.fn()}
			read={failed}
		/>,
	);
	expect(screen.getByText('Updated')).toBeInTheDocument();
	expect(screen.queryByText('First')).not.toBeInTheDocument();
});

it('cleans up a pending search when unmounted', () => {
	jest.useFakeTimers();
	const load: ReadChooseQuestions = jest.fn(() => new Promise(() => {}));
	const view = render(
		<ChooseQuestionsDrawer
			readSpecializations={readSpecializations}
			selectedQuestions={[]}
			handleSelectQuestion={jest.fn()}
			handleUnselectQuestion={jest.fn()}
			read={load}
		/>,
	);
	fireEvent.click(screen.getByText('create'));
	fireEvent.change(screen.getByLabelText('questionChooser.search'), { target: { value: 'later' } });
	view.unmount();
	act(() => {
		jest.advanceTimersByTime(350);
	});
	expect(load).not.toHaveBeenCalledWith(expect.objectContaining({ title: 'later' }));
	jest.useRealTimers();
});

it('does not broaden an invalid nonempty allowed-specializations list', async () => {
	const load: ReadChooseQuestions = jest.fn(() => Promise.resolve(result([])));
	render(
		<ChooseQuestionsDrawer
			readSpecializations={readSpecializations}
			specializations={[0]}
			selectedQuestions={[]}
			handleSelectQuestion={jest.fn()}
			handleUnselectQuestion={jest.fn()}
			read={load}
		/>,
	);
	fireEvent.click(screen.getByText('create'));
	await act(async () => {
		await Promise.resolve();
	});
	expect(load).not.toHaveBeenCalled();
	expect(screen.getAllByText('questionChooser.chooseSpecialization').length).toBeGreaterThan(0);
});

it('keeps allowed IDs usable if specialization names cannot load', async () => {
	const missingNames = () => Promise.reject(new Error('offline'));
	render(
		<ChooseQuestionsDrawer
			readSpecializations={missingNames}
			specializations={[1, 2]}
			selectedQuestions={[]}
			handleSelectQuestion={jest.fn()}
			handleUnselectQuestion={jest.fn()}
			read={read}
		/>,
	);
	fireEvent.click(screen.getByText('create'));
	expect(await screen.findByText('questionChooser.specializationError')).toBeInTheDocument();
	fireEvent.click(screen.getByTestId('dropdown-select'));
	fireEvent.click(screen.getByRole('option', { name: '2' }));
	expect(await screen.findByRole('button', { name: 'Backend question' })).toBeInTheDocument();
	expect(read).toHaveBeenLastCalledWith({ title: '', page: 1, limit: 10, specializationId: 2 });
});

it('integrates controlled selection with React Hook Form', async () => {
	const { Controller, useForm } = await import('react-hook-form');
	const Form = () => {
		const { control, watch } = useForm({ defaultValues: { questions: [] as ChooseQuestion[] } });
		return (
			<>
				<Controller
					name="questions"
					control={control}
					render={({ field }) => (
						<ChooseQuestionsDrawer
							readSpecializations={readSpecializations}
							read={read}
							selectedQuestions={field.value}
							handleSelectQuestion={(item) => field.onChange([...field.value, item])}
							handleUnselectQuestion={(id) =>
								field.onChange(field.value.filter((item) => item.id !== id))
							}
						/>
					)}
				/>
				<output>
					{watch('questions')
						.map((item) => item.id)
						.join(',')}
				</output>
			</>
		);
	};
	render(<Form />);
	fireEvent.click(screen.getByText('create'));
	fireEvent.click(await screen.findByRole('button', { name: 'Frontend question' }));
	expect(screen.getByText('1', { selector: 'output' })).toBeInTheDocument();
	await act(async () => {
		await Promise.resolve();
	});
});

it('hides old results on reopen and ignores a request closed before completion', async () => {
	let resolveSecond!: (value: ReturnType<typeof result>) => void;
	const load: ReadChooseQuestions = jest
		.fn()
		.mockResolvedValueOnce(result([{ id: 1, title: 'Old result' }]))
		.mockImplementationOnce(
			() =>
				new Promise((resolve) => {
					resolveSecond = resolve;
				}),
		)
		.mockResolvedValueOnce(result([{ id: 2, title: 'Fresh' }]));
	render(
		<ChooseQuestionsDrawer
			readSpecializations={readSpecializations}
			read={load}
			selectedQuestions={[{ id: 9, title: 'Saved' }]}
			handleSelectQuestion={jest.fn()}
			handleUnselectQuestion={jest.fn()}
		/>,
	);
	fireEvent.click(screen.getByText('create'));
	await screen.findByRole('button', { name: 'Old result' });
	fireEvent.click(
		within(screen.getByRole('dialog')).getByRole('button', { name: 'Закрыть панель' }),
	);
	fireEvent.click(screen.getByText('create'));
	expect(screen.queryByRole('button', { name: 'Old result' })).not.toBeInTheDocument();
	expect(screen.getByRole('status')).toHaveTextContent('questionChooser.loading');
	fireEvent.click(
		within(screen.getByRole('dialog')).getByRole('button', { name: 'Закрыть панель' }),
	);
	await act(async () => {
		resolveSecond(result([{ id: 3, title: 'Late' }]));
		await Promise.resolve();
	});
	fireEvent.click(screen.getByText('create'));
	expect(await screen.findByRole('button', { name: 'Fresh' })).toBeInTheDocument();
	expect(screen.queryByRole('button', { name: 'Late' })).not.toBeInTheDocument();
	expect(screen.getByText('Saved')).toBeInTheDocument();
});

it('hides cached results when specialization changes A → B → A', async () => {
	let resolveA!: (value: ReturnType<typeof result>) => void;
	let callsA = 0;
	const load: ReadChooseQuestions = (input) =>
		input.specializationId === 1
			? ++callsA === 1
				? Promise.resolve(result([{ id: 1, title: 'Cached' }]))
				: new Promise((resolve) => {
						resolveA = resolve;
					})
			: new Promise(() => {});
	render(
		<ChooseQuestionsDrawer
			readSpecializations={readSpecializations}
			read={load}
			specializations={[1, 2]}
			selectedQuestions={[]}
			handleSelectQuestion={jest.fn()}
			handleUnselectQuestion={jest.fn()}
		/>,
	);
	fireEvent.click(screen.getByText('create'));
	fireEvent.click(screen.getByTestId('dropdown-select'));
	fireEvent.click(await screen.findByRole('option', { name: 'Frontend' }));
	await screen.findByRole('button', { name: 'Cached' });
	fireEvent.click(screen.getByText('Frontend'));
	fireEvent.click(screen.getByRole('option', { name: 'Backend' }));
	fireEvent.click(screen.getByText('Backend'));
	fireEvent.click(screen.getByRole('option', { name: 'Frontend' }));
	expect(screen.queryByRole('button', { name: 'Cached' })).not.toBeInTheDocument();
	expect(screen.getByRole('status')).toHaveTextContent('questionChooser.loading');
	await act(async () => {
		resolveA(result([{ id: 3, title: 'Fresh' }]));
		await Promise.resolve();
	});
	expect(await screen.findByRole('button', { name: 'Fresh' })).toBeInTheDocument();
});

it('returns to an existing question page when total shrinks on reopen', async () => {
	const load: ReadChooseQuestions = jest
		.fn()
		.mockResolvedValueOnce(result([{ id: 1, title: 'Page one' }], 1, 20))
		.mockResolvedValueOnce(result([{ id: 2, title: 'Page two' }], 2, 20))
		.mockResolvedValueOnce(result([], 2, 5))
		.mockResolvedValueOnce(result([{ id: 3, title: 'Remaining' }], 1, 5));
	render(
		<ChooseQuestionsDrawer
			readSpecializations={readSpecializations}
			read={load}
			selectedQuestions={[{ id: 9, title: 'Saved' }]}
			handleSelectQuestion={jest.fn()}
			handleUnselectQuestion={jest.fn()}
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
	expect(load).toHaveBeenLastCalledWith({ title: '', page: 1, limit: 10 });
	expect(screen.queryByText('questionChooser.empty')).not.toBeInTheDocument();
	expect(screen.getByText('Saved')).toBeInTheDocument();
});

it('hides a previously loaded question page while returning to it', async () => {
	let resolvePage!: (value: ReturnType<typeof result>) => void;
	const load: ReadChooseQuestions = jest
		.fn()
		.mockResolvedValueOnce(result([{ id: 1, title: 'Old page one' }], 1, 20))
		.mockResolvedValueOnce(result([{ id: 2, title: 'Page two' }], 2, 20))
		.mockImplementationOnce(
			() =>
				new Promise((resolve) => {
					resolvePage = resolve;
				}),
		);
	render(
		<ChooseQuestionsDrawer
			readSpecializations={readSpecializations}
			read={load}
			selectedQuestions={[]}
			handleSelectQuestion={jest.fn()}
			handleUnselectQuestion={jest.fn()}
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
		resolvePage(result([{ id: 3, title: 'Refreshed page one' }], 1, 20));
		await Promise.resolve();
	});
	expect(await screen.findByRole('button', { name: 'Refreshed page one' })).toBeInTheDocument();
});

it('hides cached questions when search returns A → B → A', async () => {
	let resolveAgain!: (value: ReturnType<typeof result>) => void;
	const load: ReadChooseQuestions = jest
		.fn()
		.mockResolvedValueOnce(result([{ id: 1, title: 'Cached' }]))
		.mockImplementationOnce(
			() =>
				new Promise((resolve) => {
					resolveAgain = resolve;
				}),
		);
	render(
		<ChooseQuestionsDrawer
			readSpecializations={readSpecializations}
			read={load}
			selectedQuestions={[]}
			handleSelectQuestion={jest.fn()}
			handleUnselectQuestion={jest.fn()}
		/>,
	);
	fireEvent.click(screen.getByText('create'));
	await screen.findByRole('button', { name: 'Cached' });
	const input = screen.getByLabelText('questionChooser.search');
	fireEvent.change(input, { target: { value: 'B' } });
	fireEvent.change(input, { target: { value: '' } });
	await waitFor(() => expect(load).toHaveBeenCalledTimes(2));
	expect(screen.queryByRole('button', { name: 'Cached' })).not.toBeInTheDocument();
	expect(screen.getByRole('status')).toBeInTheDocument();
	await act(async () => {
		resolveAgain(result([{ id: 3, title: 'Fresh' }]));
		await Promise.resolve();
	});
	expect(await screen.findByRole('button', { name: 'Fresh' })).toBeInTheDocument();
});

it('returns to page one before showing empty when the question catalogue becomes empty', async () => {
	const load: ReadChooseQuestions = jest
		.fn()
		.mockResolvedValueOnce(result([{ id: 1, title: 'Page one' }], 1, 20))
		.mockResolvedValueOnce(result([{ id: 2, title: 'Page two' }], 2, 20))
		.mockResolvedValueOnce(result([], 2, 0))
		.mockResolvedValueOnce(result([], 1, 0));
	render(
		<ChooseQuestionsDrawer
			readSpecializations={readSpecializations}
			read={load}
			selectedQuestions={[{ id: 9, title: 'Saved' }]}
			handleSelectQuestion={jest.fn()}
			handleUnselectQuestion={jest.fn()}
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
	expect(await screen.findByText('questionChooser.empty')).toBeInTheDocument();
	expect(load).toHaveBeenLastCalledWith({ title: '', page: 1, limit: 10 });
	expect(screen.getByText('Saved')).toBeInTheDocument();
});

it('replaces an old question error with loading on reopen', async () => {
	let resolve!: (value: ReturnType<typeof result>) => void;
	const load: ReadChooseQuestions = jest
		.fn()
		.mockResolvedValueOnce({ status: 'error' })
		.mockImplementationOnce(
			() =>
				new Promise((done) => {
					resolve = done;
				}),
		);
	render(
		<ChooseQuestionsDrawer
			readSpecializations={readSpecializations}
			read={load}
			selectedQuestions={[]}
			handleSelectQuestion={jest.fn()}
			handleUnselectQuestion={jest.fn()}
		/>,
	);
	fireEvent.click(screen.getByText('create'));
	await screen.findByText('questionChooser.error');
	fireEvent.click(
		within(screen.getByRole('dialog')).getByRole('button', { name: 'Закрыть панель' }),
	);
	fireEvent.click(screen.getByText('create'));
	expect(screen.queryByText('questionChooser.error')).not.toBeInTheDocument();
	expect(screen.getByRole('status')).toBeInTheDocument();
	await act(async () => {
		resolve(result([], 1, 0));
		await Promise.resolve();
	});
	await screen.findByText('questionChooser.empty');
});
