import type { Meta, StoryObj } from '@storybook/nextjs';

import sample from '@/shared/assets/images/skills/html.png';

import { ImageWithWrapper } from './ImageWithWrapper';
import { ImageWithWrapperSkeleton } from './ImageWithWrapper.skeleton';

const meta = {
	title: 'UI/Images & Profile/ImageWithWrapper',
	component: ImageWithWrapper,
	args: { src: sample.src, alt: 'Пример' },
} satisfies Meta<typeof ImageWithWrapper>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Compact: Story = { args: { variant: 'compact' } };
export const Empty: Story = { args: { src: null } };
export const Error: Story = { args: { src: '/storybook-missing-local-image.png' } };
export const Skeleton: Story = {
	render: () => <ImageWithWrapperSkeleton width={100} height={100} />,
};
