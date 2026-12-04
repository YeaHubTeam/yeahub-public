import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Switch } from './Switch';
import { SwitchSkeleton } from './Switch.skeleton';

const meta = {
	title: 'UI/Selection/Switch',
	component: Switch,
	tags: ['autodocs'],
	args: { checked: false, onChange: () => {} },
} satisfies Meta<typeof Switch>;
export default meta;
type Story = StoryObj<typeof meta>;
export const SwitchToggle: Story = {
	render: function Render(args) {
		const [checked, setChecked] = useState(false);
		return (
			<div>
				<Switch
					{...args}
					checked={checked}
					onChange={(event) => setChecked(event.target.checked)}
				/>
				<Switch
					label="text label"
					checked={checked}
					onChange={(event) => setChecked(event.target.checked)}
				/>
				<Switch checked label="checked" onChange={() => {}} />
				<Switch disabled label="disabled" checked={false} onChange={() => {}} />
				<Switch disabled label="disabled checked" checked onChange={() => {}} />
			</div>
		);
	},
};
export const Skeleton: Story = { render: () => <SwitchSkeleton /> };
