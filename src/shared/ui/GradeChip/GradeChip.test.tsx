import { render, screen } from '@testing-library/react';

import { GradeChip } from './GradeChip';
import { GradeChipSkeleton } from './GradeChip.skeleton';

test.each(['small', 'medium'] as const)('renders %s with label and value', (size) => {
	render(<GradeChip label="Rate" value={5} size={size} dataTestId="rating" />);
	expect(screen.getByTestId('rating').tagName).toBe('LI');
	expect(screen.getByTestId('rating')).toHaveClass(`size-${size}`);
	expect(screen.getByText('Rate:')).toBeInTheDocument();
	expect(screen.getByText('5')).toBeInTheDocument();
});
test('skeleton renders with both sizes', () => {
	const { rerender, container } = render(<GradeChipSkeleton size="small" />);
	expect(container.querySelector('li')).toHaveClass('size-small');
	rerender(<GradeChipSkeleton size="medium" />);
	expect(container.querySelector('li')).toHaveClass('size-medium');
});
