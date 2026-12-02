import { render, screen } from '@testing-library/react';

import { TableCellLink } from './TableCellLink';

test('renders a localized dynamic link', () => {
	render(<TableCellLink to="/ru/courses/42" text="Course" />);
	expect(screen.getByRole('link', { name: 'Course' })).toHaveAttribute('href', '/ru/courses/42');
});
