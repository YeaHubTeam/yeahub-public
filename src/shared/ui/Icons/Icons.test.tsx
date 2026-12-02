import { render } from '@testing-library/react';

import * as icons from './index';

test('exports all 30 platform icon components', () => {
	expect(Object.keys(icons)).toHaveLength(30);
	for (const component of Object.values(icons)) expect(typeof component).toBe('function');
});
test('StepIndicatorIcon changes its SVG fill as steps advance', () => {
	const { container, rerender } = render(<icons.StepIndicatorIcon activeStep={1} />);
	const first = Array.from(container.querySelectorAll('path')).map((path) =>
		path.getAttribute('fill'),
	);
	rerender(<icons.StepIndicatorIcon activeStep={5} />);
	const last = Array.from(container.querySelectorAll('path')).map((path) =>
		path.getAttribute('fill'),
	);
	expect(first).not.toEqual(last);
});
