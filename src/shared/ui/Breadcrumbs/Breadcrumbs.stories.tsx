import type { Meta, StoryObj } from '@storybook/nextjs';

import { Breadcrumbs } from './Breadcrumbs';

const meta = {
	title: 'UI/Navigation/Breadcrumbs',
	component: Breadcrumbs,
	args: {
		ariaLabel: 'Навигационная цепочка',
		items: [
			{ label: 'Главная', href: '/ru' },
			{ label: 'Раздел', href: '/ru/example' },
			{ label: 'Текущая страница', href: '/ru/example/1' },
		],
	},
} satisfies Meta<typeof Breadcrumbs>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Single: Story = { args: { items: [{ label: 'Главная', href: '/ru' }] } };
