import type { Meta, StoryObj } from '@storybook/nextjs';

import { Card } from './Card';
import { CardSkeleton } from './Card.skeleton';
import { ExpandableCard } from './ExpandableCard';

const meta = {
	title: 'UI/Cards/Card',
	component: Card,
	args: { title: 'Карточка', children: 'Содержимое карточки' },
} satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Border: Story = { args: { withBorder: true } };
export const Shadow: Story = { args: { withShadow: true, withOutsideShadow: true } };
export const Small: Story = { args: { size: 'small' } };
export const Expandable: Story = {
	render: () => (
		<ExpandableCard title="Раскрываемая карточка" expandable withHover>
			<div>
				{Array.from({ length: 12 }, (_, i) => (
					<p key={i}>Длинное содержимое карточки {i + 1}</p>
				))}
			</div>
		</ExpandableCard>
	),
};
export const Skeleton: Story = { render: () => <CardSkeleton /> };
