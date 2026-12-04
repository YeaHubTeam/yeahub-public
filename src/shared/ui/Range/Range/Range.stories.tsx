import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Icon } from '@/shared/ui/Icon';

import type { RangeProps } from '../types';
import { Range } from './Range';

const meta = {
	title: 'UI/Numeric Input/Range',
	component: Range,
	tags: ['autodocs'],
	args: { value: 4, min: 0, max: 10, onChange: () => {}, 'aria-label': 'Значение' },
} satisfies Meta<typeof Range>;
export default meta;
type Story = StoryObj<typeof meta>;
const Example = ({ args }: { args: RangeProps }) => {
	const [value, setValue] = useState(args.value);
	return (
		<div style={{ width: 500, maxWidth: '100%' }}>
			<Range {...args} value={value} onChange={setValue} />
		</div>
	);
};
export const RangeWithScaleIcons: Story = {
	args: {
		step: 2,
		hasScale: true,
		minValueIcon: <Icon size={32} icon="arrowDownSquare" color="purple-700" />,
		maxValueIcon: <Icon size={32} icon="arrowUpSquare" color="purple-700" />,
	},
	render: (args) => <Example args={args} />,
};
export const RangeWithScale: Story = {
	args: { min: 0, max: 5, step: 1, hasScale: true },
	render: (args) => <Example args={args} />,
};
export const RangeWithoutScaleIcons: Story = {
	args: {
		value: 40,
		min: 0,
		max: 100,
		hasScale: false,
		minValueIcon: <Icon size={32} icon="arrowDownSquare" color="purple-700" />,
		maxValueIcon: <Icon size={32} icon="arrowUpSquare" color="purple-700" />,
	},
	render: (args) => <Example args={args} />,
};
export const Basic: Story = { render: (args) => <Example args={args} /> };

export const RangeWithoutScale: Story = {
	args: { value: 40, min: 0, max: 500, hasScale: false },
	render: (args) => <Example args={args} />,
};
