import { render, screen } from '@testing-library/react';

import { GaugeChart } from './GaugeChart';

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('@/shared/config', () => ({
	i18Namespace: { interviewStatistics: 'interviewStatistics' },
	InterviewStatistics: { PASSED: 'passed', SOON: 'soon' },
}));

test.each([
	{ total: 0, learned: 0, expected: '0%' },
	{ total: 10, learned: 5, expected: '50%' },
])('renders finite geometry for $total/$learned', ({ total, learned, expected }) => {
	const { container } = render(<GaugeChart total={total} learned={learned} />);
	expect(screen.getByText(expected)).toBeInTheDocument();
	const circles = container.querySelectorAll('circle');
	expect(circles).toHaveLength(2);
	for (const circle of circles) expect(circle.outerHTML).not.toMatch(/NaN|Infinity/);
	const radius = Number(circles[1].getAttribute('r'));
	const circumference = 2 * Math.PI * radius;
	expect(Number(circles[1].style.strokeDashoffset)).toBeCloseTo(
		circumference * (1 - Number.parseInt(expected, 10) / 100),
	);
});
