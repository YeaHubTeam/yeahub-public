import type { Meta, StoryObj } from '@storybook/nextjs';

import { AdditionalInfoDrawer } from './AdditionalInfoDrawer';
import { AdditionalInfoDrawerSkeleton } from './AdditionalInfoDrawer.skeleton';

const meta = {
	title: 'UI/Overlays/AdditionalInfoDrawer',
	component: AdditionalInfoDrawer,
	args: { children: <p>Дополнительная информация</p> },
} satisfies Meta<typeof AdditionalInfoDrawer>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Skeleton: Story = { render: () => <AdditionalInfoDrawerSkeleton /> };
