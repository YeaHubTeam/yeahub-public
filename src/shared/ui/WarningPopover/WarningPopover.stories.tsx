import type { Meta, StoryObj } from '@storybook/nextjs';

import { WarningPopover } from './WarningPopover';
import { WarningPopoverSkeleton } from './WarningPopover.skeleton';

const meta = {
	title: 'UI/Overlays/WarningPopover',
	component: WarningPopover,
	args: { text: 'Пример предупреждения' },
} satisfies Meta<typeof WarningPopover>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Skeleton: Story = { render: () => <WarningPopoverSkeleton /> };
