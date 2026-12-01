import { fireEvent, render, screen } from '@testing-library/react';

import { TablePagination } from './TablePagination';

jest.mock('@/shared/libs', () => ({
	getArrayFromTwoNumbers: (a: number, b: number) =>
		Array.from({ length: b - a + 1 }, (_, i) => a + i),
}));

describe('TablePagination', () => {
	it('does not render when all items fit on one page', () => {
		const { container } = render(<TablePagination page={1} total={10} onChangePage={jest.fn()} />);
		expect(container).toBeEmptyDOMElement();
	});

	it('uses the supplied page size and forwards selection', () => {
		const onChangePage = jest.fn();
		render(<TablePagination page={1} total={11} limit={5} onChangePage={onChangePage} />);
		fireEvent.click(screen.getByRole('button', { name: '3' }));
		expect(onChangePage).toHaveBeenCalledWith(3);
	});
});
