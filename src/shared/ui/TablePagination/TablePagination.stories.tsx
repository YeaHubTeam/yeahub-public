import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { TablePagination } from './TablePagination';
import { TablePaginationSkeleton } from './TablePagination.skeleton';

const Example = ({ total = 120, limit = 10 }: { total?: number; limit?: number }) => {
	const [page, setPage] = useState(1);
	return <TablePagination page={page} total={total} limit={limit} onChangePage={setPage} />;
};
const meta = { title: 'UI/Tables/TablePagination', component: Example } satisfies Meta<
	typeof Example
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {};
export const Skeleton: Story = { render: () => <TablePaginationSkeleton /> };
