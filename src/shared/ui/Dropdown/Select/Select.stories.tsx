import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Select } from './Select';

const Example = ({ disabled = false, size = 'L' }: { disabled?: boolean; size?: 'S' | 'L' }) => {
	const [open, setOpen] = useState(false);
	return (
		<Select
			prefix={null}
			suffix={null}
			label="Выберите"
			isOpen={open}
			onClick={() => setOpen(!open)}
			disabled={disabled}
			size={size}
		/>
	);
};
const meta = { title: 'UI/Selection/Select', component: Example } satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Small: Story = { args: { size: 'S' } };
export const Disabled: Story = { args: { disabled: true } };
