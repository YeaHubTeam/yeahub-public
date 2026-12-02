import type { Meta, StoryObj } from '@storybook/nextjs';

import { CopyButton } from './CopyButton';

const meta = {
	title: 'UI/Buttons & Actions/CopyButton',
	component: CopyButton,
	args: { text: 'Пример текста' },
} satisfies Meta<typeof CopyButton>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true } };
