import type { Meta, StoryObj } from '@storybook/nextjs';

import { TableCellWithTooltip } from './TableCellWithTooltip';

const text =
	'Длинный текст, который обрезается в узкой ячейке и показывается в подсказке при наведении или фокусе.';
const meta = {
	title: 'UI/Tables/TableCellWithTooltip',
	component: TableCellWithTooltip,
	args: { children: text, title: text },
	decorators: [
		(Story) => (
			<div style={{ width: 160 }}>
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof TableCellWithTooltip>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Long: Story = {};
export const Short: Story = { args: { children: 'Коротко', title: 'Коротко' } };
