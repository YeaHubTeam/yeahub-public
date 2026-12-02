import type { Meta, StoryObj } from '@storybook/nextjs';

import { PassedQuestionsStatInfoList } from './PassedQuestionsStatInfoList/PassedQuestionsStatInfoList';
import { PassedQuestionsStatInfoListSkeleton } from './PassedQuestionsStatInfoList/PassedQuestionsStatInfoList.skeleton';

const meta = {
	title: 'UI/Statistics/PassedQuestionStatInfo',
	component: PassedQuestionsStatInfoList,
	args: {
		stats: [
			{ title: 'Всего', value: '24' },
			{ title: 'Изучено', value: '16' },
		],
	},
} satisfies Meta<typeof PassedQuestionsStatInfoList>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { stats: [] } };
export const Skeleton: Story = { render: () => <PassedQuestionsStatInfoListSkeleton /> };
