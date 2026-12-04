import { fireEvent, render, screen } from '@testing-library/react';

import { OrderFilter } from './OrderFilter';

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
test('changes order and clears the selected direction', () => {
	const change = jest.fn();
	render(<OrderFilter selectedOrder="ASC" changeOrder={change} />);
	fireEvent.click(screen.getByRole('button', { name: 'sort.ascending' }));
	expect(change).toHaveBeenLastCalledWith(undefined);
	fireEvent.click(screen.getByRole('button', { name: 'sort.descending' }));
	expect(change).toHaveBeenLastCalledWith('DESC');
});
