import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';
import { Controller, useForm } from 'react-hook-form';

import type { ChooseQuestion, ReadChooseQuestions } from '../../model/types/chooseQuestions';
import { ChooseQuestionsDrawer } from './ChooseQuestionsDrawer';
import { ChooseQuestionsDrawerSkeleton } from './ChooseQuestionsDrawer.skeleton';

const ready: ReadChooseQuestions = (input) => {
	const all = Array.from({ length: 24 }, (_, index) => ({
		id: (input.specializationId ?? 1) * 100 + index + 1,
		title: `Question ${index + 1} / specialization ${input.specializationId ?? 1}`,
	})).filter((item) => item.title.toLowerCase().includes(input.title.toLowerCase()));
	return Promise.resolve({
		status: 'success',
		data: all.slice((input.page - 1) * 10, input.page * 10),
		page: input.page,
		limit: 10,
		total: all.length,
	});
};
const loading: ReadChooseQuestions = () => new Promise(() => {});
const error: ReadChooseQuestions = () => Promise.resolve({ status: 'error' });
const empty: ReadChooseQuestions = (input) =>
	Promise.resolve({ status: 'success', data: [], page: input.page, limit: 10, total: 0 });
const readSpecializations = () =>
	Promise.resolve([
		{ id: 1, title: 'Frontend' },
		{ id: 2, title: 'Backend' },
	]);
const meta = {
	title: 'Entities/ChooseQuestionsDrawer',
	component: ChooseQuestionsDrawer,
	args: {
		selectedQuestions: [],
		handleSelectQuestion: () => {},
		handleUnselectQuestion: () => {},
		read: ready,
		readSpecializations,
	},
} satisfies Meta<typeof ChooseQuestionsDrawer>;
export default meta;
type Story = StoryObj<typeof meta>;
const Demo = ({
	state = 'ready',
	initial = [],
}: {
	state?: 'ready' | 'loading' | 'error' | 'empty';
	initial?: ChooseQuestion[];
}) => {
	const [selected, setSelected] = useState(initial);
	return (
		<>
			<button type="button" onClick={() => setSelected([{ id: 201, title: 'External question' }])}>
				External selection
			</button>
			<ChooseQuestionsDrawer
				readSpecializations={readSpecializations}
				specializations={[1, 2]}
				selectedQuestions={selected}
				handleSelectQuestion={(item) =>
					setSelected((prev) => (prev.some((x) => x.id === item.id) ? prev : [...prev, item]))
				}
				handleUnselectQuestion={(id) => setSelected((prev) => prev.filter((x) => x.id !== id))}
				read={{ ready, loading, error, empty }[state]}
			/>
		</>
	);
};
export const Default: Story = { render: () => <Demo /> };
export const Selected: Story = {
	render: () => (
		<Demo
			initial={[
				{ id: 101, title: 'Question 1 / specialization 1' },
				{ id: 201, title: 'Question 1 / specialization 2' },
			]}
		/>
	),
};
export const Loading: Story = { render: () => <Demo state="loading" /> };
export const Error: Story = { render: () => <Demo state="error" /> };
export const Empty: Story = { render: () => <Demo state="empty" /> };
export const Mobile: Story = {
	render: () => <Demo />,
	parameters: { viewport: { defaultViewport: 'mobile1' } },
};
export const Skeleton: Story = { render: () => <ChooseQuestionsDrawerSkeleton /> };
export const MobileSkeleton: Story = {
	render: () => <ChooseQuestionsDrawerSkeleton />,
	parameters: { viewport: { defaultViewport: 'mobile1' } },
};

export const Form: Story = {
	render: function FormStory() {
		const { control } = useForm({ defaultValues: { questions: [] as ChooseQuestion[] } });
		return (
			<Controller
				name="questions"
				control={control}
				render={({ field }) => (
					<ChooseQuestionsDrawer
						read={ready}
						readSpecializations={readSpecializations}
						specializations={[1, 2]}
						selectedQuestions={field.value}
						handleSelectQuestion={(item) => field.onChange([...field.value, item])}
						handleUnselectQuestion={(id) =>
							field.onChange(field.value.filter((item) => item.id !== id))
						}
					/>
				)}
			/>
		);
	},
};
