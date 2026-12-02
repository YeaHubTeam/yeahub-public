import type { Meta, StoryObj } from '@storybook/nextjs';

import { Skeleton } from './Skeleton';

const meta = {
	title: 'UI/Feedback/Skeleton',
	component: Skeleton,
	args: { width: 200, height: 24 },
} satisfies Meta<typeof Skeleton>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Circle: Story = { args: { width: 48, height: 48, borderRadius: '50%' } };
export const Blur: Story = { args: { variant: 'blur', width: 200, height: 80, text: 'Загрузка' } };
export const Composite: Story = {
	render: () => (
		<div style={{ display: 'grid', gap: 12 }}>
			<Skeleton width={48} height={48} borderRadius="50%" />
			<Skeleton width={200} height={20} />
			<Skeleton width={140} height={20} />
		</div>
	),
};
