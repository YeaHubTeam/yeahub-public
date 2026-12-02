import { render, screen, within } from '@testing-library/react';

import { TableMobile } from './TableMobile';

const items = [
	{ id: 'a', title: 'Первый' },
	{ id: 'b', title: 'Второй' },
];
const head = (item: (typeof items)[number]) => (
	<tr>
		<th scope="col">{item.title}</th>
	</tr>
);
const body = (_item: (typeof items)[number], index?: number) => (
	<tr>
		<td>Значение {index}</td>
	</tr>
);

test('renders separate semantic tables in order with custom content', () => {
	render(
		<TableMobile
			items={items}
			renderTableMobileHead={head}
			renderTableMobileBody={body}
			getRowKey={(item) => item.id}
		/>,
	);
	const tables = screen.getAllByRole('table');
	expect(tables).toHaveLength(2);
	expect(within(tables[0]).getByRole('columnheader')).toHaveTextContent('Первый');
	expect(within(tables[1]).getByRole('cell')).toHaveTextContent('Значение 1');
});

test('renders an empty list and supports the original API', () => {
	const { rerender } = render(
		<TableMobile items={[]} renderTableMobileHead={head} renderTableMobileBody={body} />,
	);
	expect(screen.queryByRole('table')).not.toBeInTheDocument();
	rerender(<TableMobile items={items} renderTableMobileHead={head} renderTableMobileBody={body} />);
	expect(screen.getAllByRole('table')).toHaveLength(2);
});
