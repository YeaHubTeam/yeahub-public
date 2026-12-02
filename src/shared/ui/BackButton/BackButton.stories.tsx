import type { Meta, StoryObj } from '@storybook/nextjs';

import { BackButton } from './BackButton';
import { BackButtonSkeleton } from './BackButton.skeleton';

const meta = { title: 'UI/Navigation/BackButton', component: BackButton } satisfies Meta<
	typeof BackButton
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Round: Story = { args: { appearance: 'round' } };
export const Skeleton: Story = { render: () => <BackButtonSkeleton /> };
