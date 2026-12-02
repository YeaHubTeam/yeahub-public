import type { Meta, StoryObj } from '@storybook/nextjs';

import { Input } from '@/shared/ui/Input';

import { FormField } from './FormField';
import { FormFieldSkeleton } from './FormField.skeleton';

const meta = {
	title: 'UI/Forms/FormField',
	component: FormField,
	argTypes: {
		label: { description: 'Заголовок поля' },
		description: { description: 'Дополнительное описание под заголовком' },
		direction: {
			description: 'Расположение заголовка относительно контента',
			options: ['row', 'column'],
			control: { type: 'radio' },
		},
		isLimitWidth: { description: 'Ограничение максимальной ширины поля' },
		children: { description: 'Контент поля' },
	},
	args: {
		label: 'Название',
		description: 'Подпись и описание поля',
		children: <Input label="Название" />,
	},
} satisfies Meta<typeof FormField>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Column: Story = { args: { direction: 'column' } };
export const Skeleton: Story = { render: () => <FormFieldSkeleton /> };

export const WithDescription: Story = {
	args: {
		label: 'Поле с подсказкой',
		description: 'Это вспомогательный текст, который поясняет, что нужно вводить',
	},
};
export const LimitWidth: Story = { args: { label: 'С ограничением ширины', isLimitWidth: true } };
