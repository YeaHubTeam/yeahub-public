import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';
import { Controller, useForm } from 'react-hook-form';

import { SelectorFixtures } from '../../../../../.storybook/selectorFixtures';
import type { FixtureState } from '../../../../../.storybook/selectorFixtures';
import { ChooseTasksDrawer } from './ChooseTasksDrawer';
import type { TaskData } from './ChooseTasksDrawer';
import { ChooseTasksDrawerSkeleton } from './ChooseTasksDrawer.skeleton';

const meta = {
	title: 'Entities/ChooseTasksDrawer',
	component: ChooseTasksDrawer,
	args: { selectedTasks: [], handleSelectTask: () => {}, handleUnselectTask: () => {} },
} satisfies Meta<typeof ChooseTasksDrawer>;
export default meta;
type Story = StoryObj<typeof meta>;
const Demo = ({
	state = 'ready',
	initial = [],
}: {
	state?: FixtureState;
	initial?: TaskData[];
}) => {
	const [selected, setSelected] = useState(initial);
	return (
		<SelectorFixtures state={state}>
			<button type="button" onClick={() => setSelected([{ id: 'task-12', title: 'Task 12' }])}>
				External selection
			</button>
			<ChooseTasksDrawer
				selectedTasks={selected}
				handleSelectTask={(task) =>
					setSelected((current) =>
						current.some((item) => item.id === task.id) ? current : [...current, task],
					)
				}
				handleUnselectTask={(id) =>
					setSelected((current) => current.filter((item) => item.id !== id))
				}
			/>
		</SelectorFixtures>
	);
};
export const Default: Story = { render: () => <Demo /> };
export const Selected: Story = {
	render: () => (
		<Demo
			initial={[
				{ id: 'task-1', title: 'Task 1' },
				{ id: 'task-12', title: 'Task 12' },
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
export const Skeleton: Story = { render: () => <ChooseTasksDrawerSkeleton /> };
export const MobileSkeleton: Story = {
	render: () => <ChooseTasksDrawerSkeleton />,
	parameters: { viewport: { defaultViewport: 'mobile1' } },
};
export const Form: Story = {
	render: function FormStory() {
		const { control } = useForm({ defaultValues: { tasks: [] as TaskData[] } });
		return (
			<SelectorFixtures>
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
			</SelectorFixtures>
		);
	},
};
