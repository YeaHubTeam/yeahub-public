import type { Meta, StoryObj } from '@storybook/nextjs';

import { AccordionMentor } from './AccordionMentor';

const meta = {
	title: 'UI/Navigation/AccordionMentor',
	component: AccordionMentor,
	args: { title: 'Раздел', children: 'Содержимое', number: '1' },
} satisfies Meta<typeof AccordionMentor>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Open: Story = { args: { defaultOpen: true } };
export const WithMedia: Story = { args: { media: <div>Media</div>, moveTitle: true } };
