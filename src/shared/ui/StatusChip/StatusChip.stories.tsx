import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { StatusChip } from './StatusChip';
import { StatusChipSkeleton } from './StatusChip.skeleton';

const meta = {
	title: 'UI/Data Display/StatusChip',
	component: StatusChip,
	tags: ['autodocs'],
	argTypes: {
		status: {
			control: 'object',
			description: 'Status text and color variant (green, yellow, red or purple)',
		},
		size: { control: 'select', options: ['small', 'medium', 'large', 'medium-rounded'] },
	},
	args: { status: { text: 'Статус', variant: 'green' } },
} satisfies Meta<typeof StatusChip>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Variants: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
			{(['green', 'yellow', 'red', 'purple'] as const).map((variant) => (
				<StatusChip key={variant} status={{ text: variant, variant }} />
			))}
		</div>
	),
};
export const Sizes: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
			{(['small', 'medium', 'large', 'medium-rounded'] as const).map((size) => (
				<StatusChip key={size} size={size} status={{ text: size, variant: 'green' }} />
			))}
		</div>
	),
};
export const Interactive: Story = {
	render: function Render(args) {
		const [active, setActive] = useState(false);
		return <StatusChip {...args} isActive={active} onClick={() => setActive(!active)} />;
	},
};
export const Disabled: Story = { args: { disabled: true, onClick: () => {} } };
export const Skeleton: Story = { render: () => <StatusChipSkeleton /> };

export const Green: Story = { args: { status: { variant: 'green', text: 'Green chip' } } };
export const Yellow: Story = { args: { status: { variant: 'yellow', text: 'Yellow chip' } } };
export const Red: Story = { args: { status: { variant: 'red', text: 'Red chip' } } };
export const Purple: Story = { args: { status: { variant: 'purple', text: 'Purple chip' } } };
