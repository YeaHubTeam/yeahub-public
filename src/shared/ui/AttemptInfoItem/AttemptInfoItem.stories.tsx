import type { Meta, StoryObj } from '@storybook/nextjs';

import { AttemptInfoItem } from './AttemptInfoItem';

const meta = {
	title: 'UI/Statistics/AttemptInfoItem',
	component: AttemptInfoItem,
	args: { name: 'Успешно', value: 75, itemStyle: { color: 'var(--color-green-700)' } },
	decorators: [
		(Story) => (
			<ul>
				<Story />
			</ul>
		),
	],
} satisfies Meta<typeof AttemptInfoItem>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Zero: Story = { args: { value: 0 } };
