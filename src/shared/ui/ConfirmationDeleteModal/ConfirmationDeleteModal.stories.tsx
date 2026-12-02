import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Button } from '@/shared/ui/Button';

import { ConfirmationDeleteModal } from './ConfiramationDeleteModal';

const Example = () => {
	const [open, setOpen] = useState(false);
	const [removed, setRemoved] = useState(false);
	return (
		<>
			<Button onClick={() => setOpen(true)}>Открыть удаление</Button>
			<ConfirmationDeleteModal
				isOpen={open}
				onClose={() => setOpen(false)}
				confirmationName="УДАЛИТЬ"
				onDelete={() => setRemoved(true)}
				modalTitle="Подтверждение"
				confirmButtonText="Удалить"
				discardButtonText="Отмена"
				deleteDescriptionModal="Введите текст для подтверждения"
				deleteLabel="Введите УДАЛИТЬ"
				deletePlaceholder="УДАЛИТЬ"
			/>
			{removed && <p>Подтверждено локально</p>}
		</>
	);
};
const meta = {
	title: 'UI/Confirmation/ConfirmationDeleteModal',
	component: Example,
} satisfies Meta<typeof Example>;
export default meta;
export const Interactive: StoryObj<typeof meta> = {};
