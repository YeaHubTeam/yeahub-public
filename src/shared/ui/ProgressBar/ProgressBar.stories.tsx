import type { Meta, StoryObj } from '@storybook/nextjs';

import { ProgressBar } from './ProgressBar';
import { ProgressBarSkeleton } from './ProgressBar.skeleton';

const meta = {
	title: 'UI/Statistics/ProgressBar',
	component: ProgressBar,
	args: { currentCount: 40, totalCount: 100, label: '40%' },
} satisfies Meta<typeof ProgressBar>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { currentCount: 0, label: '0%' } };
export const Complete: Story = { args: { currentCount: 100, label: '100%' } };
export const Variants: Story = {
	render: (args) => (
		<div style={{ display: 'grid', gap: 12 }}>
			{(['small', 'medium', 'large'] as const).map((variant) => (
				<ProgressBar {...args} key={variant} variant={variant} label={variant} />
			))}
			{(['green', 'yellow', 'red', 'purple'] as const).map((color) => (
				<ProgressBar {...args} key={color} color={color} label={color} />
			))}
		</div>
	),
};
export const Skeleton: Story = { render: (args) => <ProgressBarSkeleton {...args} /> };
