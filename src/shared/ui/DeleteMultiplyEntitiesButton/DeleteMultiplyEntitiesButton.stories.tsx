import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { TableV2 } from '@/shared/ui/TableV2';
import type { TableRowId } from '@/shared/ui/TableV2';

import { DeleteMultiplyEntitiesButton } from './DeleteMultiplyEntitiesButton';

const Example = ({
	count = 2,
	outcome = 'success',
}: {
	count?: number;
	outcome?: 'success' | 'error' | 'pending';
}) => {
	const [result, setResult] = useState('');
	return (
		<>
			<DeleteMultiplyEntitiesButton
				selectedCount={count}
				onDelete={async () => {
					setResult('');
					if (outcome === 'pending')
						await new Promise<void>((resolve) => setTimeout(resolve, 3000));
					if (outcome === 'error') {
						setResult('Ошибка операции у потребителя');
						throw new Error('Demo');
					}
					setResult('Операция завершена');
				}}
			/>
			<p role="status">{result}</p>
		</>
	);
};
const SelectionExample = () => {
	const [selected, setSelected] = useState<TableRowId[]>([]);
	return (
		<>
			<TableV2
				data={[
					{ id: 1, title: 'Один' },
					{ id: 2, title: 'Два' },
				]}
				columns={[{ id: 'title', header: 'Название' }]}
				selectedRowIds={selected}
				onSelectedRowIdsChange={setSelected}
				labels={{
					selectAll: 'Выбрать все',
					selectRow: (row) => `Выбрать ${row.title}`,
					actions: 'Действия',
					more: 'Ещё',
				}}
			/>
			<DeleteMultiplyEntitiesButton
				selectedCount={selected.length}
				onDelete={() => {
					setSelected([]);
					return Promise.resolve();
				}}
			/>
		</>
	);
};
const meta = {
	title: 'UI/DeleteMultiplyEntitiesButton',
	component: Example,
	args: { count: 2, outcome: 'success' },
} satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const NoneSelected: Story = { args: { count: 0 } };
export const OneSelected: Story = { args: { count: 1 } };
export const MultipleSelected: Story = {};
export const Pending: Story = { args: { outcome: 'pending' } };
export const Failure: Story = { args: { outcome: 'error' } };
export const WithTable: Story = { render: () => <SelectionExample /> };
