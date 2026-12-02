import type { Meta, StoryObj } from '@storybook/nextjs';

import { SectionLabel } from './SectionLabel';

const meta = {
	title: 'UI/Data Display/SectionLabel',
	component: SectionLabel,
	args: { text: 'Название раздела' },
} satisfies Meta<typeof SectionLabel>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
