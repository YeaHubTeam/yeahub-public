import type { Meta, StoryObj } from '@storybook/nextjs';

import { AuthorInfo } from './AuthorInfo';

const meta = {
	title: 'UI/Images & Profile/AuthorInfo',
	component: AuthorInfo,
	args: { createdBy: { id: '1', username: 'Автор' } },
} satisfies Meta<typeof AuthorInfo>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Centered: Story = { args: { isCenter: true } };
