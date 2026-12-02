import type { Meta, StoryObj } from '@storybook/nextjs';

import { TableCellEntityList } from './TableCellEntityList';

const Example = ({ empty = false }: { empty?: boolean }) => (
	<TableCellEntityList
		showCount={2}
		items={
			empty
				? []
				: [
						{ id: 1, title: 'React' },
						{ id: 2, title: 'TypeScript' },
						{ id: 3, title: 'Next.js' },
					]
		}
	/>
);
const meta = { title: 'UI/Tables/TableCellEntityList', component: Example } satisfies Meta<
	typeof Example
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Expandable: Story = {};
export const Empty: Story = { args: { empty: true } };
