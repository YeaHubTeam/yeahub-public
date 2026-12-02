import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Checkbox } from './Checkbox';
import { CheckboxSkeleton } from './Checkbox.skeleton';

const meta = {
	title: 'UI/Selection/Checkbox',
	component: Checkbox,
	args: { label: 'Выберите меня' },
	parameters: { layout: 'centered' },
	tags: ['autodocs'],
	argTypes: {
		label: { control: 'text' },
		disabled: { control: 'boolean' },
		checked: { control: 'boolean' },
	},
} satisfies Meta<typeof Checkbox>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Disabled: Story = { args: { label: 'Отключенный', disabled: true } };
export const Checked: Story = { args: { label: 'Включенный', checked: true, onChange: () => {} } };
export const Intermediate: Story = { args: { isIntermediate: true, onChange: () => {} } };
export const Controlled: Story = {
	render: function Render(args) {
		const [checked, setChecked] = useState(false);
		return (
			<Checkbox
				{...args}
				checked={checked}
				onChange={(event) => setChecked(event.target.checked)}
			/>
		);
	},
};
export const Skeleton: Story = { render: () => <CheckboxSkeleton /> };
