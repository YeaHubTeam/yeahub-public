import type { Meta, StoryObj } from '@storybook/nextjs';

import { GradeChip } from './GradeChip';
import { GradeChipSkeleton } from './GradeChip.skeleton';

const meta = {
	title: 'UI/Data Display/GradeChip',
	component: GradeChip,
	args: { label: 'Уровень', value: 3 },
} satisfies Meta<typeof GradeChip>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Medium: Story = {};
export const Small: Story = { args: { size: 'small' } };
export const Skeleton: Story = { render: () => <GradeChipSkeleton /> };
