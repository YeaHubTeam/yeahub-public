import { fireEvent, render, screen } from '@testing-library/react';

import { Accordion } from './Accordion';
import { AccordionSkeleton } from './Accordion.skeleton';

test('renders native disclosure with the requested responsive title', () => {
	const { container } = render(
		<Accordion title="Question" responsiveTitle>
			Answer
		</Accordion>,
	);
	const details = container.querySelector('details');
	expect(details).not.toHaveAttribute('open');
	fireEvent.click(screen.getByText('Question'));
	expect(details).toHaveAttribute('open');
	fireEvent.click(screen.getByText('Question'));
	expect(details).not.toHaveAttribute('open');
	expect(screen.getByText('Question')).toHaveClass('responsive-title');
	expect(screen.getByText('Answer')).toBeInTheDocument();
});

test('skeleton is not interactive', () => {
	const { container } = render(<AccordionSkeleton />);
	expect(container.querySelector('summary')).toBeNull();
	expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
});
