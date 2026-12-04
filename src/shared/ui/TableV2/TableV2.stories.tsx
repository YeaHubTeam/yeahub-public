import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { StatusChip } from '@/shared/ui/StatusChip';
import { TablePagination } from '@/shared/ui/TablePagination';

import { TableV2 } from './TableV2';
import type { SortingState, TableColumn, TableRowId } from './types';

type Row = {
	id: number;
	title: string;
	status: string;
	summary?: string;
	category?: string;
	extra?: string;
};
const rows: Row[] = [
	{ id: 1, title: 'Первый элемент', status: 'Готов' },
	{ id: 2, title: 'Длинное название для демонстрации таблицы', status: 'Черновик' },
	{ id: 3, title: 'Недоступный элемент', status: 'Готов' },
];
const columns: TableColumn<Row>[] = [
	{ id: 'title', header: 'Название', enableSorting: true },
	{ id: 'status', header: 'Статус', width: '180px' },
];
const TableExample = ({
	fetching = false,
	wide = false,
}: {
	fetching?: boolean;
	wide?: boolean;
}) => {
	const [selected, setSelected] = useState<TableRowId[]>([]);
	const [page, setPage] = useState(1);
	const [lastAction, setLastAction] = useState('');
	const [sorting, setSorting] = useState<SortingState<keyof Row>>(null);
	return (
		<>
			<TableV2
				data={page === 1 ? rows : [{ id: 4, title: 'Вторая страница', status: 'Черновик' }]}
				columns={
					wide
						? [
								{ ...columns[0], width: '320px' },
								{
									id: 'status',
									header: 'Статус',
									width: '240px',
									cell: ({ row }) => (
										<StatusChip
											status={{
												text: row.status,
												variant: row.status === 'Готов' ? 'green' : 'yellow',
											}}
										/>
									),
								},
								{ id: 'summary', header: 'Описание', width: '300px', accessor: (row) => row.title },
								{ id: 'category', header: 'Категория', width: '240px', accessor: () => 'Пример' },
								{
									id: 'extra',
									header: 'Дополнительно',
									width: '240px',
									accessor: () => 'Дополнительная колонка',
								},
							]
						: columns
				}
				actions={(row) => [
					{ kind: 'detail', label: 'Просмотр', onClick: () => setLastAction(row.title) },
					{
						kind: 'edit',
						label: 'Изменить',
						onClick: () => setLastAction(`Изменить ${row.title}`),
					},
					{ kind: 'copy', label: 'Копировать' },
				]}
				sorting={sorting}
				onSortingChange={setSorting}
				selectedRowIds={selected}
				onSelectedRowIdsChange={setSelected}
				isRowSelectionDisabled={(row) => row.id === 3}
				tableState={{ isFetching: fetching }}
				labels={{
					selectAll: 'Выбрать все',
					selectRow: (row) => `Выбрать ${row.title}`,
					actions: 'Действия',
					more: 'Ещё',
				}}
			/>
			<TablePagination page={page} total={20} limit={10} onChangePage={setPage} />
			<p>
				{lastAction} Выбрано: {selected.join(', ') || 'нет'}; сортировка:{' '}
				{sorting ? `${sorting.columnId} ${sorting.direction}` : 'нет'}
			</p>
		</>
	);
};
const meta = { title: 'UI/Tables/TableV2', component: TableExample } satisfies Meta<
	typeof TableExample
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const SelectionAndSorting: Story = {};
export const Loading: Story = { args: { fetching: true } };
export const Empty: Story = {
	render: () => (
		<TableV2<Row>
			data={[]}
			columns={columns}
			labels={{
				selectAll: 'Выбрать все',
				selectRow: (row) => row.title,
				actions: 'Действия',
				more: 'Ещё',
			}}
		/>
	),
};

export const Wide: Story = { args: { wide: true } };
