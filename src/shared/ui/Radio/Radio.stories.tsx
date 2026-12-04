import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Radio } from './Radio';
import { RadioSkeleton } from './Radio.skeleton';

const meta = {
	title: 'UI/Selection/Radio',
	component: Radio,
	parameters: { layout: 'centered' },
	tags: ['autodocs'],
	args: { checked: false, onChange: () => {} },
} satisfies Meta<typeof Radio>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Basic: Story = {
	render: function Render() {
		const [value, setValue] = useState('first');
		return (
			<div>
				<Radio label="Checked" checked={value === 'first'} onChange={() => setValue('first')} />
				<Radio label="Default" checked={value === 'second'} onChange={() => setValue('second')} />
				<Radio label="Disabled" disabled checked={false} onChange={() => {}} />
				<Radio label="Checked & disabled" disabled checked onChange={() => {}} />
			</div>
		);
	},
};
export const Skeleton: Story = { render: () => <RadioSkeleton /> };
