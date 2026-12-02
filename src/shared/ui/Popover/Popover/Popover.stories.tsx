import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';

import type { PopoverProps } from '../types';
import { Popover } from './Popover';

const Example = ({
	mode = 'body',
	isMobile = false,
	isTablet = false,
	placement = 'bottom-end',
	body = 'Some content inside the popover',
	header,
	footer,
	menuItems,
	isOpen,
	onClickOutside,
}: {
	mode?: 'body' | 'header' | 'footer' | 'menu' | 'controlled';
	isMobile?: boolean;
	isTablet?: boolean;
	placement?: PopoverProps['placement'];
	body?: string;
	header?: PopoverProps['header'];
	footer?: PopoverProps['footer'];
	menuItems?: PopoverProps['menuItems'];
	isOpen?: boolean;
	onClickOutside?: () => void;
}) => {
	const [open, setOpen] = useState(false);
	const controlled = mode !== 'body' || isOpen !== undefined;
	return (
		<Popover
			ariaLabel="Меню"
			isMobile={isMobile}
			isTablet={isTablet}
			placement={placement}
			body={mode === 'menu' ? undefined : body}
			header={
				header ??
				(mode === 'header'
					? { titleText: 'Popover Title', dismissible: true, onDismiss: () => setOpen(false) }
					: undefined)
			}
			footer={
				footer ??
				(mode === 'footer'
					? {
							primaryAction: { children: 'Confirm', onClick: () => setOpen(false) },
							secondaryAction: { children: 'Cancel', onClick: () => setOpen(false) },
							footerContent: 'Additional information',
						}
					: undefined)
			}
			menuItems={
				menuItems ??
				(mode === 'menu'
					? [
							{ title: 'Profile', icon: <Icon icon="student" />, onClick: () => setOpen(false) },
							{ title: 'Settings', icon: <Icon icon="settings" />, onClick: () => setOpen(false) },
							{ renderComponent: () => <Button onClick={() => setOpen(false)}>Logout</Button> },
						]
					: undefined)
			}
			{...(controlled
				? {
						isOpen: isOpen ?? open,
						onClickOutside: () => {
							setOpen(false);
							onClickOutside?.();
						},
					}
				: { onClickOutside })}
		>
			{({ onToggle }) => (
				<Button onClick={controlled ? () => setOpen(!open) : onToggle}>Toggle Popover</Button>
			)}
		</Popover>
	);
};
const meta = {
	title: 'UI/Overlays/Popover',
	component: Example,
	tags: ['autodocs'],
	argTypes: {
		isOpen: { control: 'boolean', description: 'Control the open state of the Popover' },
		onClickOutside: { control: false, description: 'Callback for click outside the popover' },
		header: { control: 'object', description: 'Header configuration or React node' },
		footer: { control: 'object', description: 'Footer configuration or React node' },
		menuItems: { control: 'object', description: 'Array of menu items' },
		body: { control: 'text', description: 'Content of the popover body' },
		placement: {
			control: 'select',
			options: [
				'auto',
				'auto-start',
				'auto-end',
				'top',
				'top-start',
				'top-end',
				'bottom',
				'bottom-start',
				'bottom-end',
				'right',
				'right-start',
				'right-end',
				'left',
				'left-start',
				'left-end',
			],
			description: 'Placement of the popover',
		},
		isMobile: { control: 'boolean', description: 'Simulate mobile view' },
		isTablet: { control: 'boolean', description: 'Simulate tablet view' },
	},
	parameters: {
		docs: {
			description: { component: 'Модульная панель с содержимым, заголовком, действиями и меню.' },
		},
	},
} satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const WithHeader: Story = { args: { mode: 'header' } };
export const WithFooter: Story = { args: { mode: 'footer' } };
export const WithMenuItems: Story = { args: { mode: 'menu' } };
export const Controlled: Story = { args: { mode: 'controlled' } };

export const WithCustomPlacement: Story = { args: { placement: 'top' } };
export const MobileView: Story = { args: { isMobile: true } };
export const TabletView: Story = { args: { isTablet: true } };
