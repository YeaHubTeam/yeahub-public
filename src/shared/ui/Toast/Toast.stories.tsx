import type { Meta, StoryObj } from '@storybook/nextjs';

import { Button } from '@/shared/ui/Button';

import { toast } from './Toast';
import { ToastProvider } from './ToastProvider';
import type { ToastVariant } from './types';

const Example = ({
	variant = 'success',
	message = 'Пример уведомления',
	duration = 3000,
}: {
	variant?: ToastVariant;
	message?: string;
	duration?: number;
}) => (
	<>
		<ToastProvider />
		<div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
			<Button onClick={() => toast[variant](message, { duration })}>Показать</Button>
			<Button onClick={() => toast.success(<strong>Сообщение с JSX</strong>)}>JSX</Button>
			<Button
				onClick={() => {
					toast.success('Первое');
					toast.warning('Второе');
					toast.error('Третье');
				}}
			>
				Несколько
			</Button>
		</div>
		<p>Закройте уведомление кнопкой или дождитесь автоматического закрытия.</p>
	</>
);
const meta = {
	title: 'UI/Feedback/Toast',
	component: Example,
	tags: ['autodocs'],
	parameters: {
		layout: 'centered',
		docs: {
			description: {
				component:
					'Уведомления success, warning и error на основе react-hot-toast. Duration и сообщение можно изменить через controls.',
			},
		},
	},
	argTypes: {
		variant: {
			control: 'select',
			options: ['success', 'warning', 'error'],
			description: 'Вариант уведомления',
		},
		message: { control: 'text', description: 'Сообщение' },
		duration: { control: 'number', description: 'Время показа в миллисекундах' },
	},
} satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Success: Story = { args: { variant: 'success', message: 'Это сообщение об успехе!' } };
export const Warning: Story = { args: { variant: 'warning', message: 'Это предупреждение!' } };
export const Error: Story = { args: { variant: 'error', message: 'Это сообщение об ошибке!' } };
export const LongMessage: Story = {
	args: {
		message: 'Длинное уведомление для проверки переноса текста на узких мобильных экранах. '.repeat(
			5,
		),
		duration: 10000,
	},
};

export const Mobile: Story = {
	args: {
		message: 'Длинное уведомление для проверки переноса текста на мобильном экране.',
		duration: 10000,
	},
	globals: { viewport: { value: 'mobile1', isRotated: false } },
};
