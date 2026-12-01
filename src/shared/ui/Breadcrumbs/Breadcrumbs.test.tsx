import { render, screen } from '@testing-library/react';

import { Breadcrumbs } from './Breadcrumbs';

test('renders localized links and marks the current item', () => {
	render(
		<Breadcrumbs
			ariaLabel="Navigation"
			items={[
				{ label: 'Курсы', href: '/ru/courses' },
				{ label: 'Курс', href: '/ru/courses/42' },
			]}
		/>,
	);
	expect(screen.getByRole('navigation', { name: 'Navigation' })).toBeInTheDocument();
	expect(screen.getByRole('link', { name: 'Курсы' })).toHaveAttribute('href', '/ru/courses');
	expect(screen.getByText('Курс')).toHaveAttribute('aria-current', 'page');
});
test('does not render a single crumb', () => {
	const { container } = render(
		<Breadcrumbs ariaLabel="Navigation" items={[{ label: 'One', href: '/one' }]} />,
	);
	expect(container).toBeEmptyDOMElement();
});
