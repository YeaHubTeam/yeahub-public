import type { Meta, StoryObj } from '@storybook/nextjs';

import { StatisticsIntl } from '@/../.storybook/helpers/StatisticsIntl';

import { AdditionalStatInfoGauge } from './AdditionalStatInfoGauge/AdditionalStatInfoGauge';
import { AdditionalStatInfoGaugeSkeleton } from './AdditionalStatInfoGauge/AdditionalStatInfoGauge.skeleton';

const meta = {
	title: 'UI/Statistics/AdditionalStatInfoGauge',
	component: AdditionalStatInfoGauge,
	args: {
		title: 'Статистика',
		total: 10,
		learned: 6,
		statsInfo: [
			{ title: 'Изучено', value: '6' },
			{ title: 'Всего', value: '10' },
		],
	},
	decorators: [
		(Story) => (
			<StatisticsIntl>
				<Story />
			</StatisticsIntl>
		),
	],
} satisfies Meta<typeof AdditionalStatInfoGauge>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { learned: 0, statsInfo: [] } };
export const Skeleton: Story = { render: () => <AdditionalStatInfoGaugeSkeleton /> };
