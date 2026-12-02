import type { Meta, StoryObj } from '@storybook/nextjs';

import { Accordion } from './Accordion';
import { AccordionSkeleton } from './Accordion.skeleton';

const meta = {
	title: 'UI/Navigation/Accordion',
	component: Accordion,
	parameters: { layout: 'centered' },
	tags: ['autodocs'],
} satisfies Meta<typeof Accordion>;
export default meta;
type Story = StoryObj<typeof meta>;
export const WithChildren: Story = {
	args: {
		title: 'Как выглядит базовая структура HTML страницы?',
		children: <div>Базовая структура состоит из DOCTYPE, html, head, body</div>,
	},
};
export const Responsive: Story = {
	args: { title: 'Адаптивный заголовок', responsiveTitle: true, children: 'Содержимое' },
};
export const Skeleton: Story = {
	args: { title: '', children: null },
	render: () => <AccordionSkeleton />,
};
