import type { Meta, StoryObj } from '@storybook/nextjs';

import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';

const meta = {
	title: 'UI/Buttons & Actions/Button',
	component: Button,
	args: { children: 'Кнопка' },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Primary: Story = {};
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Outline: Story = { args: { variant: 'outline' } };
export const Destructive: Story = { args: { variant: 'destructive' } };
export const Small: Story = { args: { size: 'small' } };
export const Large: Story = { args: { size: 'large' } };
export const Disabled: Story = { args: { disabled: true } };
export const WithIcon: Story = { args: { preffix: <Icon icon="check" /> } };

export const AllVariants: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
			{(
				[
					'primary',
					'secondary',
					'outline',
					'tertiary',
					'tertiary-link',
					'destructive',
					'destructive-secondary',
					'destructive-outline',
					'destructive-tertiary',
					'link',
					'link-gray',
					'link-purple',
					'primary-inverse',
				] as const
			).map((variant) => (
				<Button key={variant} variant={variant}>
					{variant}
				</Button>
			))}
		</div>
	),
};
export const AllSizes: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
			{(['small', 'medium', 'large', 'x-large'] as const).map((size) => (
				<Button key={size} size={size}>
					{size}
				</Button>
			))}
		</div>
	),
};
