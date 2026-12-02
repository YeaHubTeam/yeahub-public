import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { TextArea } from './TextArea';
import { TextAreaSkeleton } from './TextArea.skeleton';

const meta = { title: 'UI/Forms/TextArea', component: TextArea, tags: ['autodocs'] } satisfies Meta<
	typeof TextArea
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const TextAreaDefault: Story = { args: { placeholder: 'Default TextArea' } };
export const TextAreaDisabled: Story = {
	args: { placeholder: 'Disabled TextArea', disabled: true },
};
export const TextAreaError: Story = { args: { placeholder: 'Error TextArea', state: 'error' } };
export const TextAreaValid: Story = { args: { placeholder: 'Valid TextArea', state: 'valid' } };
export const Readonly: Story = { args: { isReadonly: true, defaultValue: 'Только чтение' } };
export const Controlled: Story = {
	render: function Render(args) {
		const [value, setValue] = useState('Текст');
		return (
			<TextArea
				{...args}
				value={value}
				onChange={(event) => setValue(event.target.value)}
				limit={100}
			/>
		);
	},
};
export const Skeleton: Story = { render: () => <TextAreaSkeleton /> };
