import { fireEvent, render, screen } from '@testing-library/react';

import { TableCellEntityList } from './TableCellEntityList';

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
test('expands, collapses and creates links for dynamic ids', () => {
	render(
		<TableCellEntityList
			showCount={1}
			items={[
				{ id: 1, title: 'One' },
				{ id: 2, title: 'Two' },
			]}
			url="/items/:id"
		/>,
	);
	expect(screen.queryByText('Two')).toBeNull();
	fireEvent.click(screen.getByRole('button', { name: 'expand' }));
	expect(screen.getByText('Two').closest('a')).toHaveAttribute('href', '/items/2');
	fireEvent.click(screen.getByRole('button', { name: 'collapse' }));
	expect(screen.queryByText('Two')).toBeNull();
});
test('empty list has no toggle', () => {
	render(<TableCellEntityList showCount={1} items={[]} />);
	expect(screen.queryByRole('button')).toBeNull();
});
