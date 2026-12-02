import type { Meta, StoryObj } from '@storybook/nextjs';

import sample from '@/shared/assets/images/skills/html.png';

import { AuthAvatarFrame } from './AuthAvatarFrame';

const meta = {
	title: 'UI/Images & Profile/AuthAvatarFrame',
	component: AuthAvatarFrame,
	args: { link: null },
} satisfies Meta<typeof AuthAvatarFrame>;
export default meta;
type Story = StoryObj<typeof meta>;
export const WithoutImage: Story = {};
export const WithImage: Story = { args: { link: sample.src } };
