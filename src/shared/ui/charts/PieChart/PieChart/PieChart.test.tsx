import { render } from '@testing-library/react';

import { PieChart } from './PieChart';

jest.mock('@/shared/config', () => ({ i18Namespace: { translation: 'translation' } }));

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('@/shared/libs', () => ({ useScreenSize: () => ({ isMobileS: false }) }));

test.each([{ pieData: [] }, { pieData: [{ name: 'zero', value: 0 }] }])(
	'does not render non-finite SVG values for empty and zero data',
	({ pieData }) => {
		const { container } = render(<PieChart totalAttempt={0} pieData={pieData} />);
		expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
	},
);

test('renders positive arcs using their actual radius, preserving zero values in the legend', () => {
	const { container, getByText } = render(
		<PieChart
			totalAttempt={3}
			pieData={[
				{ name: 'one', value: 1 },
				{ name: 'zero', value: 0 },
				{ name: 'two', value: 2 },
			]}
		/>,
	);
	const arcs = Array.from(container.querySelectorAll('circle[stroke]'));
	expect(arcs).toHaveLength(2);
	const radius = Number(arcs[0].getAttribute('r'));
	const lengths = arcs[0].getAttribute('stroke-dasharray')!.split(' ').map(Number);
	expect(lengths[0] + lengths[1]).toBeCloseTo(2 * Math.PI * radius);
	expect(getByText('zero')).toBeInTheDocument();
	expect(arcs[0]).toHaveAttribute('stroke', '#8C8C8C');
	expect(container.querySelector('[style*="rgb(140, 140, 140)"]')).not.toBeNull();
});

test('keeps arc lengths nonnegative for many segments', () => {
	const pieData = Array.from({ length: 100 }, (_, i) => ({ name: String(i), value: 1 }));
	const { container } = render(<PieChart totalAttempt={100} pieData={pieData} />);
	expect(container.querySelectorAll('circle[stroke]')).toHaveLength(100);
	for (const arc of container.querySelectorAll('circle[stroke]')) {
		expect(
			arc
				.getAttribute('stroke-dasharray')!
				.split(' ')
				.map(Number)
				.every((value) => value >= 0),
		).toBe(true);
	}
});
