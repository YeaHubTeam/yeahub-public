import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Button } from '@/shared/ui/Button';

import { ErrorBoundary } from './ErrorBoundary';

const Thrower = ({ fail }: { fail: boolean }) => {
	if (fail) throw new Error('Контролируемая демонстрационная ошибка');
	return <p>Содержимое доступно</p>;
};
const Example = () => {
	const [fail, setFail] = useState(false);
	const [key, setKey] = useState(0);
	return (
		<>
			<Button onClick={() => setFail(true)}>Вызвать ошибку</Button>
			<Button
				onClick={() => {
					setFail(false);
					setKey((value) => value + 1);
				}}
			>
				Восстановить
			</Button>
			<ErrorBoundary key={key} fallback={<p role="alert">Локальная ошибка перехвачена</p>}>
				<Thrower fail={fail} />
			</ErrorBoundary>
		</>
	);
};
const meta = { title: 'UI/Feedback/ErrorBoundary', component: Example } satisfies Meta<
	typeof Example
>;
export default meta;
export const Interactive: StoryObj<typeof meta> = {};
