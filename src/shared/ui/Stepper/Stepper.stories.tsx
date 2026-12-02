import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Stepper } from './Stepper';
import type { Step } from './types';

const steps: Step<number>[] = [
	{ id: 1, label: 'Начало', image: 'user', Component: () => <div>Content_1</div> },
	{ id: 2, label: 'Настройка', image: 'settings', Component: () => <div>Content_2</div> },
	{ id: 3, label: 'Шаг 3', image: 'check', Component: () => <div>Content_3</div> },
	{ id: 4, label: 'Шаг 4', image: 'student', Component: () => <div>Content_4</div> },
	{ id: 5, label: 'Завершение', image: 'student', Component: () => <div>Content_5</div> },
];
const Example = ({ isMobile = false }: { isMobile?: boolean }) => {
	const [active, setActive] = useState(steps[0]);
	const Panel = active.Component;
	return (
		<div
			style={{
				display: 'flex',
				flexDirection: isMobile ? 'column' : 'row',
				gap: 40,
				padding: 30,
				background: isMobile ? undefined : 'var(--color-purple-700)',
			}}
		>
			<Stepper steps={steps} activeStep={active} setActiveStep={setActive} isMobile={isMobile} />
			<Panel />
		</div>
	);
};
const meta = {
	title: 'UI/Navigation/Stepper',
	component: Example,
	parameters: {
		layout: 'centered',
		docs: {
			description: {
				component:
					'Steps: array of step definitions; activeStep: current step; setActiveStep: updates the current step.',
			},
		},
	},
	tags: ['autodocs'],
	argTypes: {
		isMobile: {
			description: 'Defines the mobile display mode of the component.',
			control: 'boolean',
		},
	},
} satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Desktop: Story = {};
export const Mobile: Story = { args: { isMobile: true } };
