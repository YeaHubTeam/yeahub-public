import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { ToggleShowAllButton } from '@/shared/ui/ToggleShowAllButton';

const meta = {
	title: 'UI/Buttons & Actions/ToggleShowAllButton',
	component: ToggleShowAllButton,
	args: { isToggled: false, onToggle: () => {} },
} satisfies Meta<typeof ToggleShowAllButton>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {
	render: function Render() {
		const [open, setOpen] = useState(false);
		return <ToggleShowAllButton isToggled={open} onToggle={() => setOpen(!open)} />;
	},
};
