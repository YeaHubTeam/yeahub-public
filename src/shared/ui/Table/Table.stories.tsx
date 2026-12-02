import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import type { SelectedEntity } from '@/shared/libs/app';
import { Button } from '@/shared/ui/Button';

import { Table } from './Table';
import { TableSkeleton } from './Table.skeleton';

const rows = [
	{ id: 1, title: 'Первый элемент' },
	{ id: 2, title: 'Длинный текст для демонстрации содержимого таблицы' },
	{ id: 3, title: 'Недоступная строка', disabled: true },
];
const TableExample = () => {
	const [selected, setSelected] = useState<SelectedEntity<number>[]>([]);
	const [message, setMessage] = useState('');
	return (
		<>
			<Table
				items={rows}
				selectedItems={selected}
				onSelectItems={setSelected}
				onRowClick={(item) => setMessage(item.title)}
				renderTableHeader={() => (
					<>
						<th>Название</th>
						<th>ID</th>
					</>
				)}
				renderTableBody={(item) => (
					<>
						<td>{item.title}</td>
						<td>{item.id}</td>
					</>
				)}
				renderActions={(item) => (
					<Button onClick={() => setMessage(`Действие ${item.id}`)}>Действие</Button>
				)}
				hasCopyButton
			/>
			<p>
				Выбрано: {selected.length}. {message}
			</p>
		</>
	);
};
const meta = { title: 'UI/Tables/Table', component: TableExample } satisfies Meta<
	typeof TableExample
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const SelectionAndActions: Story = {};
export const Empty: Story = {
	render: () => (
		<Table items={[]} renderTableHeader={() => <th>Название</th>} renderTableBody={() => null} />
	),
};
export const Skeleton: Story = { render: () => <TableSkeleton rowCount={3} /> };

const ActionExample = () => {
	const [message, setMessage] = useState('');
	return (
		<>
			<Table
				items={rows}
				renderTableHeader={() => <th>Название</th>}
				renderTableBody={(item) => <td>{item.title}</td>}
				renderActions={(item) => (
					<Button onClick={() => setMessage(`Действие ${item.title}`)}>Действие</Button>
				)}
			/>
			<p>{message}</p>
		</>
	);
};
export const WithActions: Story = { render: () => <ActionExample /> };
export const WithCopyButton: Story = {
	render: () => (
		<Table
			items={rows}
			renderTableHeader={() => <th>Название</th>}
			renderTableBody={(item) => <td>{item.title}</td>}
			hasCopyButton
		/>
	),
};
