import type { Meta, StoryObj } from '@storybook/nextjs';

import { Button } from '@/shared/ui/Button';

import { BackHeader } from './BackHeader';
import { BackHeaderSkeleton } from './BackHeader.skeleton';

const meta = { title: 'UI/Navigation/BackHeader', component: BackHeader } satisfies Meta<
	typeof BackHeader
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = { args: { children: <Button>Действие</Button> } };
export const Skeleton: Story = { render: () => <BackHeaderSkeleton /> };
