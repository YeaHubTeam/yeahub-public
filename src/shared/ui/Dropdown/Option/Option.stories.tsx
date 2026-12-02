import type { Meta, StoryObj } from '@storybook/nextjs';

import { Option } from './Option';

const meta = {
	title: 'UI/Selection/Option',
	component: Option,
	args: { value: 'react', label: 'React', onClick: () => {} },
} satisfies Meta<typeof Option>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Selected: Story = { args: { isSelected: true } };
export const Multiple: Story = { args: { multiple: true, isSelected: true } };
export const Disabled: Story = { args: { disabled: true } };
