import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Tabs } from './Tabs';
import { TabsSkeleton } from './Tabs.skeleton';
import type { Tab, TabColor } from './types';

const tabs: Tab<string>[] = [
	{ id: 'first', label: 'Первый', count: 3, Component: () => <p>Первая панель</p> },
	{ id: 'second', label: 'Второй', Component: () => <p>Вторая панель</p> },
];
const Example = ({ color = 'default' }: { color?: TabColor }) => {
	const [active, setActive] = useState(tabs[0]);
	const Panel = active.Component;
	return (
		<>
			<Tabs
				tabs={tabs}
				activeTab={active}
				setActiveTab={setActive}
				color={color}
				disableHashUpdate
			/>
			<div role="tabpanel">
				<Panel />
			</div>
		</>
	);
};
const meta = {
	title: 'UI/Navigation/Tabs',
	component: Example,
	parameters: {
		layout: 'centered',
		docs: {
			description: {
				component:
					'tabs: array of tab definitions; activeTab: current tab; setActiveTab: updates the current tab. The consumer renders the active panel.',
			},
		},
	},
	tags: ['autodocs'],
	argTypes: { color: { control: 'select', options: ['default', 'gray'] } },
} satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Gray: Story = { args: { color: 'gray' } };
export const Skeleton: Story = { render: () => <TabsSkeleton tabs={['first', 'second']} /> };
