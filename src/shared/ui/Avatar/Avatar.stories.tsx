import type { Meta, StoryObj } from '@storybook/nextjs';

import sample from '@/shared/assets/images/skills/html.png';

import { Avatar } from './Avatar';
import { AvatarSkeleton } from './Avatar.skeleton';

const meta = {
	title: 'UI/Images & Profile/Avatar',
	component: Avatar,
	tags: ['autodocs'],
	parameters: { layout: 'centered' },
	argTypes: {
		image: { control: 'text', description: 'Avatar image url' },
		size: { description: 'Avatar size' },
		borderRadius: { description: 'Border radius' },
		withBorder: { description: 'Show border' },
	},
} satisfies Meta<typeof Avatar>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = { args: { size: 50, borderRadius: 25, withBorder: false } };
export const WithoutImage: Story = { args: { size: 50 } };
export const WithBorder: Story = { args: { borderRadius: 25, withBorder: true } };
export const WithImage: Story = { args: { image: sample.src, size: 50 } };
export const WithBorderAndImage: Story = { args: { image: sample.src, withBorder: true } };
export const Skeleton: Story = { render: () => <AvatarSkeleton /> };
