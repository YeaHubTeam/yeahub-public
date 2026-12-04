import { fireEvent, render, screen } from '@testing-library/react';

import { TableV2 } from './TableV2';
import type { TableColumn } from './types';

const rows = [
	{ id: 1, title: 'One' },
	{ id: 2, title: 'Two', disabled: true },
];
const columns: TableColumn<(typeof rows)[number]>[] = [
	{ id: 'title', header: 'Title', enableSorting: true },
];
const labels = {
	selectAll: 'Select all',
	selectRow: (row: (typeof rows)[number]) => `Select ${row.title}`,
	actions: 'Actions',
	more: 'More',
};

test('select all preserves ids from other pages and ignores disabled rows', () => {
	const select = jest.fn();
	const { rerender } = render(
		<TableV2
			data={rows}
			columns={columns}
			labels={labels}
			selectedRowIds={[99]}
			onSelectedRowIdsChange={select}
		/>,
	);
	fireEvent.click(screen.getByRole('checkbox', { name: 'Select all' }));
	expect(select).toHaveBeenCalledWith([99, 1]);
	expect(screen.getByRole('checkbox', { name: 'Select Two' })).toBeDisabled();
	rerender(
		<TableV2
			data={rows}
			columns={columns}
			labels={labels}
			selectedRowIds={[99, 1]}
			onSelectedRowIdsChange={select}
		/>,
	);
	fireEvent.click(screen.getByRole('checkbox', { name: 'Select all' }));
	expect(select).toHaveBeenLastCalledWith([99]);
});
test('sort cycles through ascending, descending and none without sorting data', () => {
	const change = jest.fn();
	const { rerender } = render(
		<TableV2 data={rows} columns={columns} labels={labels} onSortingChange={change} />,
	);
	fireEvent.click(screen.getByRole('button', { name: 'Title' }));
	expect(change).toHaveBeenLastCalledWith({ columnId: 'title', direction: 'ASC' });
	rerender(
		<TableV2
			data={rows}
			columns={columns}
			labels={labels}
			sorting={{ columnId: 'title', direction: 'ASC' }}
			onSortingChange={change}
		/>,
	);
	fireEvent.click(screen.getByRole('button', { name: 'Title' }));
	expect(change).toHaveBeenLastCalledWith({ columnId: 'title', direction: 'DESC' });
	rerender(
		<TableV2
			data={rows}
			columns={columns}
			labels={labels}
			sorting={{ columnId: 'title', direction: 'DESC' }}
			onSortingChange={change}
		/>,
	);
	fireEvent.click(screen.getByRole('button', { name: 'Title' }));
	expect(change).toHaveBeenLastCalledWith(null);
});

test('disconnects observers for sticky columns', () => {
	const intersectionDisconnect = jest.fn();
	const resizeDisconnect = jest.fn();
	const originalIntersection = global.IntersectionObserver;
	const originalResize = global.ResizeObserver;
	global.IntersectionObserver = class {
		observe = jest.fn();
		unobserve = jest.fn();
		disconnect = intersectionDisconnect;
		takeRecords = jest.fn(() => []);
		root = null;
		rootMargin = '';
		thresholds = [];
	};
	global.ResizeObserver = class {
		observe = jest.fn();
		unobserve = jest.fn();
		disconnect = resizeDisconnect;
	};
	const { unmount } = render(
		<TableV2
			data={rows}
			columns={columns}
			labels={labels}
			selectedRowIds={[]}
			onSelectedRowIdsChange={jest.fn()}
		/>,
	);
	unmount();
	expect(intersectionDisconnect).toHaveBeenCalledTimes(1);
	expect(resizeDisconnect).toHaveBeenCalled();
	global.IntersectionObserver = originalIntersection;
	global.ResizeObserver = originalResize;
});
test('renders without ResizeObserver', () => {
	const originalResize = global.ResizeObserver;
	const originalIntersection = global.IntersectionObserver;
	global.ResizeObserver = undefined as unknown as typeof ResizeObserver;
	global.IntersectionObserver = class {
		observe = jest.fn();
		unobserve = jest.fn();
		disconnect = jest.fn();
		takeRecords = jest.fn(() => []);
		root = null;
		rootMargin = '';
		thresholds = [];
	};
	expect(() =>
		render(
			<TableV2
				data={rows}
				columns={columns}
				labels={labels}
				selectedRowIds={[]}
				onSelectedRowIdsChange={jest.fn()}
			/>,
		),
	).not.toThrow();
	global.ResizeObserver = originalResize;
	global.IntersectionObserver = originalIntersection;
});
