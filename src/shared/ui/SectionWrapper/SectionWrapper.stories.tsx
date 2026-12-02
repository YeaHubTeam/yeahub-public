import type { Meta, StoryObj } from '@storybook/nextjs';

import { SectionWrapper } from './SectionWrapper';

const meta = {
	title: 'UI/Cards/SectionWrapper',
	component: SectionWrapper,
	args: { title: 'Раздел', subtitle: 'Подзаголовок', children: <p>Содержимое раздела</p> },
} satisfies Meta<typeof SectionWrapper>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const WithAction: Story = { args: { actionTitle: 'Подробнее', actionRoute: '/ru' } };
