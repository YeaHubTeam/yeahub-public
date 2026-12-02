import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { DeleteButton } from './DeleteButton';
import { DeleteButtonSkeleton } from './DeleteButton.skeleton';

const meta = {
	title: 'UI/Buttons & Actions/DeleteButton',
	component: DeleteButton,
	args: { onDelete: () => {} },
} satisfies Meta<typeof DeleteButton>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {
	render: function Render(args) {
		const [removed, setRemoved] = useState(false);
		return (
			<>
				<DeleteButton {...args} onDelete={() => setRemoved(true)} />
				{removed && <p>Подтверждено локально</p>}
			</>
		);
	},
};
export const Disabled: Story = { args: { disabled: true } };
export const Detail: Story = { args: { isDetailPage: true } };
export const Skeleton: Story = { render: () => <DeleteButtonSkeleton /> };
