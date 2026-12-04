import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Button } from '@/shared/ui/Button';

import { NotificationModal } from './NotificationModal';

const Example = () => {
	const [open, setOpen] = useState(false);
	return (
		<>
			<Button onClick={() => setOpen(true)}>Показать</Button>
			<NotificationModal
				isOpen={open}
				onClose={() => setOpen(false)}
				notificationTitle="Уведомление"
				notificationMessage="Пример информационного сообщения"
			/>
		</>
	);
};
const meta = { title: 'UI/Confirmation/NotificationModal', component: Example } satisfies Meta<
	typeof Example
>;
export default meta;
export const Interactive: StoryObj<typeof meta> = {};
