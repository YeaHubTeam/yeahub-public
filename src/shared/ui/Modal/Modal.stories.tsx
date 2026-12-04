import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

const meta = {
	title: 'UI/Overlays/Modal',
	component: Modal,
	args: { isOpen: false, onClose: () => {} },
} satisfies Meta<typeof Modal>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {
	render: function Render(args) {
		const [open, setOpen] = useState(false);
		return (
			<>
				<Button onClick={() => setOpen(true)}>Открыть</Button>
				<Modal
					{...args}
					isOpen={open}
					onClose={() => setOpen(false)}
					title="Заголовок"
					buttonPrimaryText="Готово"
					buttonPrimaryClick={() => setOpen(false)}
					buttonOutlineText="Отмена"
					buttonOutlineClick={() => setOpen(false)}
				>
					Содержимое
				</Modal>
			</>
		);
	},
};
