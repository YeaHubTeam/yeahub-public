import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Button } from '@/shared/ui/Button';

import { BlockerDialog } from './BlockerDialogModal';

const Example = () => {
	const [open, setOpen] = useState(false);
	const [result, setResult] = useState('');
	return (
		<>
			<Button onClick={() => setOpen(true)}>Открыть подтверждение</Button>
			<BlockerDialog
				isOpen={open}
				onClose={() => setOpen(false)}
				onCancel={() => {
					setResult('Отменено');
					setOpen(false);
				}}
				onOk={() => {
					setResult('Подтверждено');
					setOpen(false);
				}}
				message="Подтвердите действие"
			/>
			<p>{result}</p>
		</>
	);
};
const meta = { title: 'UI/Confirmation/BlockerDialog', component: Example } satisfies Meta<
	typeof Example
>;
export default meta;
export const Interactive: StoryObj<typeof meta> = {};
