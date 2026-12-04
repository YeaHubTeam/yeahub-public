import type { Meta, StoryObj } from '@storybook/nextjs';

import { BreadcrumbItem } from './BreadcrumbItem';

const meta = {
	title: 'UI/Navigation/BreadcrumbItem',
	component: BreadcrumbItem,
	args: { children: 'Раздел', to: '/ru' },
} satisfies Meta<typeof BreadcrumbItem>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Link: Story = {};
export const Current: Story = { args: { isCurrent: true } };
