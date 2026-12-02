import type { Meta, StoryObj } from '@storybook/nextjs';

import { TableCellLink } from './TableCellLink';

const meta = {
	title: 'UI/Tables/TableCellLink',
	component: TableCellLink,
	args: { to: '/ru', text: 'Локальная ссылка' },
} satisfies Meta<typeof TableCellLink>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
