import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Button } from '@/shared/ui/Button';

import { Drawer, type DrawerProps } from './Drawer';

const Example = ({ position = 'right', width }: Pick<DrawerProps, 'position' | 'width'>) => {
	const [open, setOpen] = useState(false);
	return (
		<>
			<Button onClick={() => setOpen(true)}>Открыть</Button>
			<Drawer
				isOpen={open}
				onClose={() => setOpen(false)}
				position={position}
				width={width}
				hasCloseButton
			>
				<div style={{ padding: 24 }}>
					<h2>Панель</h2>
					<p>Escape и кнопка закрывают панель.</p>
					<Button onClick={() => setOpen(false)}>Готово</Button>
				</div>
			</Drawer>
		</>
	);
};
const meta = { title: 'UI/Overlays/Drawer', component: Example } satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Right: Story = {};
export const Left: Story = { args: { position: 'left' } };
export const Bottom: Story = { args: { position: 'bottom' } };
export const CustomWidth: Story = { args: { width: 480 } };
