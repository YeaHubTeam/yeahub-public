import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { SelectWithChips } from './SelectWithChips';

const items = {
	react: { id: 'react', title: 'React' },
	next: { id: 'next', title: 'Next.js' },
	ts: { id: 'ts', title: 'TypeScript' },
};
const Example = ({ disabled = false }: { disabled?: boolean }) => {
	const [selected, setSelected] = useState<string[]>(['react']);
	return (
		<SelectWithChips
			title="Выбрано"
			placeholder="Выберите"
			disabled={disabled}
			itemsDictionary={items}
			selectedItems={selected}
			options={Object.values(items).map((item) => ({ label: item.title, value: item.id }))}
			onChange={(value) => {
				if (value)
					setSelected((previous) => (previous.includes(value) ? previous : [...previous, value]));
			}}
			handleDeleteItem={(id) => () =>
				setSelected((previous) => previous.filter((value) => value !== id))
			}
		/>
	);
};
const meta = { title: 'UI/Selection/SelectWithChips', component: Example } satisfies Meta<
	typeof Example
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {};
export const Disabled: Story = { args: { disabled: true } };
