import { fireEvent, render, screen, within } from '@testing-library/react';

import { Table } from './Table';

jest.mock('@/shared/libs', () => ({}));
const items = [
	{ id: 1, title: 'One' },
	{ id: 2, title: 'Two', disabled: true },
];
const header = () => <th>Name</th>;
const body = (item: (typeof items)[number]) => (
	<td>
		<a href="#example">{item.title}</a>
	</td>
);
test('selection excludes disabled rows and row activation ignores controls', () => {
	const select = jest.fn();
	const rowClick = jest.fn();
	render(
		<Table
			items={items}
			renderTableHeader={header}
			renderTableBody={body}
			selectedItems={[]}
			onSelectItems={select}
			onRowClick={rowClick}
		/>,
	);
	fireEvent.click(screen.getByRole('checkbox', { name: 'Select all rows' }));
	expect(select).toHaveBeenCalledWith([{ id: 1, title: 'One', disabled: undefined }]);
	fireEvent.click(screen.getByRole('link', { name: 'One' }));
	expect(rowClick).not.toHaveBeenCalled();
	const row = screen.getAllByTestId('table-row')[0];
	fireEvent.click(within(row).getByRole('checkbox'));
	expect(rowClick).not.toHaveBeenCalled();
	fireEvent.keyDown(row, { key: 'Enter' });
	expect(rowClick).toHaveBeenCalledWith(items[0]);
	expect(screen.getByRole('checkbox', { name: 'Select Two' })).toBeDisabled();
});

test('row action does not activate the row', () => {
	const rowClick = jest.fn();
	const action = jest.fn();
	render(
		<Table
			items={items}
			renderTableHeader={header}
			renderTableBody={body}
			onRowClick={rowClick}
			renderActions={() => (
				<button type="button" onClick={action}>
					Action
				</button>
			)}
		/>,
	);
	fireEvent.click(screen.getAllByRole('button', { name: 'Action' })[0]);
	expect(action).toHaveBeenCalledTimes(1);
	expect(rowClick).not.toHaveBeenCalled();
});
