import type { Meta, StoryObj } from '@storybook/nextjs';

import { Icon } from '@/shared/ui/Icon';

import { IconButton } from './IconButton';
import { IconButtonSkeleton } from './IconButton.skeleton';

const meta = {
	title: 'UI/Buttons & Actions/IconButton',
	component: IconButton,
	args: { icon: <Icon icon="check" />, 'aria-label': 'Подтвердить' },
} satisfies Meta<typeof IconButton>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Round: Story = { args: { form: 'round', variant: 'outline' } };
export const Disabled: Story = { args: { disabled: true } };
export const Active: Story = { args: { isActive: true } };
export const Skeleton: Story = { render: () => <IconButtonSkeleton /> };

export const AllVariants: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
			{(
				[
					'primary',
					'secondary',
					'outline',
					'tertiary',
					'link',
					'destructive',
					'destructive-secondary',
					'destructive-outline',
					'destructive-tertiary',
				] as const
			).map((variant) => (
				<IconButton
					key={variant}
					variant={variant}
					aria-label={variant}
					icon={<Icon icon="check" />}
				/>
			))}
		</div>
	),
};
export const AllSizes: Story = {
	render: () => (
		<div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
			{(['small', 'medium', 'large'] as const).map((size) => (
				<IconButton key={size} size={size} aria-label={size} icon={<Icon icon="check" />} />
			))}
		</div>
	),
};
