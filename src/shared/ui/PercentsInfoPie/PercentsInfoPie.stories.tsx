import type { Meta, StoryObj } from '@storybook/nextjs';

import { PercentsInfoPie } from './PercentsInfoPie';
import { PercentsInfoPieSkeleton } from './PercentsInfoPie.skeleton';

const meta = {
	title: 'UI/Statistics/PercentsInfoPie',
	component: PercentsInfoPie,
	args: {
		title: 'Результаты',
		totalAttempt: 10,
		attemptStats: [
			{ name: 'Верно', value: 7, itemStyle: { color: 'var(--color-green-700)' } },
			{ name: 'Ошибка', value: 3, itemStyle: { color: 'var(--color-red-700)' } },
		],
	},
} satisfies Meta<typeof PercentsInfoPie>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { totalAttempt: 0, attemptStats: [] } };
export const Skeleton: Story = { render: () => <PercentsInfoPieSkeleton attemptStatsLength={2} /> };
