import { render } from '@testing-library/react';

import { ProgressBarSkeleton } from './ProgressBar.skeleton';

test('supports a variant and optional label skeleton', () => {
	const { container, rerender } = render(
		<ProgressBarSkeleton currentCount={0} totalCount={1} variant="medium" label="progress" />,
	);
	expect(container.querySelector('.progress-bar-medium')).toBeInTheDocument();
	expect(container.querySelectorAll('.skeleton')).toHaveLength(2);
	rerender(<ProgressBarSkeleton currentCount={0} totalCount={1} />);
	expect(container.querySelector('.progress-bar-small')).toBeInTheDocument();
	expect(container.querySelectorAll('.skeleton')).toHaveLength(1);
});
