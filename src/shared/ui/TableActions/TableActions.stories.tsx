import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { TableActions } from './TableActions';

const Example = ({
	single = false,
	disabled = false,
}: {
	single?: boolean;
	disabled?: boolean;
}) => {
	const [last, setLast] = useState('');
	return (
		<>
			<TableActions
				moreLabel="Другие действия"
				copyText="Пример"
				actions={
					single
						? [{ kind: 'detail', label: 'Просмотр', onClick: () => setLast('Просмотр'), disabled }]
						: [
								{ kind: 'detail', label: 'Просмотр', onClick: () => setLast('Просмотр') },
								{ kind: 'edit', label: 'Редактировать', onClick: () => setLast('Редактировать') },
								{ kind: 'delete', label: 'Удалить', onClick: () => setLast('Удалить'), disabled },
								{ kind: 'copy', label: 'Копировать' },
							]
				}
			/>
			<p>{last}</p>
		</>
	);
};
const meta = { title: 'UI/Tables/TableActions', component: Example } satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Grouped: Story = {};
export const Single: Story = { args: { single: true } };
export const Disabled: Story = { args: { single: true, disabled: true } };
