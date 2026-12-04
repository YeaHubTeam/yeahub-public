import type { Meta, StoryObj } from '@storybook/nextjs';

import { FiltersDrawer } from './FiltersDrawer';
import { FiltersDrawerSkeleton } from './FiltersDrawer.skeleton';

const meta = {
	title: 'UI/Filters/FiltersDrawer',
	component: FiltersDrawer,
	args: { children: <p>Содержимое фильтров</p> },
} satisfies Meta<typeof FiltersDrawer>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Active: Story = { args: { hasFilters: true } };
export const Skeleton: Story = { render: () => <FiltersDrawerSkeleton /> };
