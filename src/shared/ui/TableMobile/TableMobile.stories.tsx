import type { Meta, StoryObj } from '@storybook/nextjs';

import { Table } from '@/shared/ui/Table';

import { TableMobile } from './TableMobile';

type Row = { id: number; title: string; description: string };
const rows: Row[] = [
	{ id: 1, title: 'Первый элемент', description: 'Короткое описание' },
	{
		id: 2,
		title: 'Второй элемент',
		description:
			'Длинное описание содержимого, которое переносится на несколько строк в узком контейнере и сохраняет читаемость.',
	},
];
const Example = ({ items = rows, desktop = false }: { items?: Row[]; desktop?: boolean }) => (
	<>
		{desktop && (
			<Table
				items={items}
				renderTableHeader={() => (
					<>
						<th>Название</th>
						<th>Описание</th>
					</>
				)}
				renderTableBody={(item) => (
					<>
						<td>{item.title}</td>
						<td>{item.description}</td>
					</>
				)}
			/>
		)}
		<TableMobile
			items={items}
			getRowKey={(item) => item.id}
			renderTableMobileHead={(item) => (
				<tr>
					<th scope="col">{item.title}</th>
				</tr>
			)}
			renderTableMobileBody={(item) => (
				<tr>
					<td>
						{item.description} <a href="#details">Подробнее</a>
					</td>
				</tr>
			)}
		/>
	</>
);
const meta = { title: 'UI/TableMobile', component: Example } satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Multiple: Story = {};
export const One: Story = { args: { items: rows.slice(0, 1) } };
export const Empty: Story = { args: { items: [] } };
export const MobileWidth: Story = {
	decorators: [
		(Story) => (
			<div style={{ width: 320 }}>
				<Story />
			</div>
		),
	],
};
export const WithDesktopTable: Story = { args: { desktop: true } };
