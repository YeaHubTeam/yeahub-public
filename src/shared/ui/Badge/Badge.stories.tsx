import type { Meta, StoryObj } from '@storybook/nextjs';

import { Badge, CountBadge } from './index';

const meta = {
	title: 'UI/Data Display/Badge',
	component: Badge,
	args: { icon: 'warning', text: 'Важно' },
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Red: Story = {};
export const Purple: Story = { args: { variant: 'purple', color: 'purple-700' } };
export const Count: Story = { render: () => <CountBadge count={12} /> };
