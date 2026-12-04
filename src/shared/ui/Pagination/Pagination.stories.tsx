import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Pagination } from './Pagination';
import { PaginationSkeleton } from './Pagination.skeleton';

const Example = ({ totalPages = 12 }: { totalPages?: number }) => {
	const [page, setPage] = useState(1);
	return (
		<Pagination
			page={page}
			totalPages={totalPages}
			onChangePage={setPage}
			onPrevPageClick={() => setPage(page - 1)}
			onNextPageClick={() => setPage(page + 1)}
		/>
	);
};
const meta = { title: 'UI/Navigation/Pagination', component: Example } satisfies Meta<
	typeof Example
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {};
export const FewPages: Story = { args: { totalPages: 3 } };
export const Skeleton: Story = { render: () => <PaginationSkeleton /> };
