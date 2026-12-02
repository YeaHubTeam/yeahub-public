import type { Meta, StoryObj } from '@storybook/nextjs';

import { EmptyStub } from './EmptyStub';

const meta = {
	title: 'UI/Feedback/EmptyStub',
	component: EmptyStub,
	args: { text: 'Пример' },
} satisfies Meta<typeof EmptyStub>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
