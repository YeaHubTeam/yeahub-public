import type { Meta, StoryObj } from '@storybook/nextjs';

import { GraphProgressBar } from './GraphProgressBar';
import { GraphProgressBarSkeleton } from './GraphProgressBar.skeleton';

const meta = {
	title: 'UI/Statistics/GraphProgressBar',
	component: GraphProgressBar,
	args: { currentCount: 40, totalCount: 100, label: '40%', title: 'Прогресс' },
} satisfies Meta<typeof GraphProgressBar>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Row: Story = {};
export const Column: Story = { args: { direction: 'column', height: 160 } };
export const Empty: Story = { args: { currentCount: 0, label: '0%' } };
export const Skeleton: Story = {
	render: () => (
		<GraphProgressBarSkeleton
			currentSize={120}
			barWidth={20}
			direction="row"
			labelWidth={50}
			titleWidth={120}
		/>
	),
};
