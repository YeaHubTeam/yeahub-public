import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { ShowToggleButton } from './ShowToggleButton';

const Example = () => {
	const [open, setOpen] = useState(false);
	return <ShowToggleButton isExpanded={open} onToggle={() => setOpen(!open)} />;
};
const meta = { title: 'UI/Buttons & Actions/ShowToggleButton', component: Example } satisfies Meta<
	typeof Example
>;
export default meta;
export const Interactive: StoryObj<typeof meta> = {};
