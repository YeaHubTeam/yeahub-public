import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Input } from '@/shared/ui/Input';

const meta = {
	title: 'UI/Forms/Input',
	component: Input,
	args: { label: 'Поле', placeholder: 'Введите текст' },
} satisfies Meta<typeof Input>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true, value: 'Недоступно' } };
export const Error: Story = { args: { error: true, defaultValue: 'Ошибка' } };
export const Controlled: Story = {
	render: function Render(args) {
		const [value, setValue] = useState('Текст');
		return <Input {...args} value={value} onChange={(event) => setValue(event.target.value)} />;
	},
};

export const Readonly: Story = { args: { value: 'Только чтение', readOnly: true } };
export const Sizes: Story = {
	render: (args) => (
		<div style={{ display: 'grid', gap: 12 }}>
			<Input {...args} size="L" placeholder="Large" />
			<Input {...args} size="S" placeholder="Small" />
		</div>
	),
};
