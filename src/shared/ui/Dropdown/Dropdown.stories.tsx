import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Dropdown, DropdownSkeleton, Option } from './index';

const labels = ['React', 'Next.js', 'TypeScript'];
const Example = ({
	multiple = false,
	searchable = false,
	disabled = false,
}: {
	multiple?: boolean;
	searchable?: boolean;
	disabled?: boolean;
}) => {
	const [selected, setSelected] = useState<string[]>([]);
	const [query, setQuery] = useState('');
	const choose = (value: string | number) => {
		const text = String(value);
		setSelected((previous) =>
			multiple
				? previous.includes(text)
					? previous.filter((x) => x !== text)
					: [...previous, text]
				: [text],
		);
	};
	return (
		<Dropdown
			label="Технологии"
			disabled={disabled}
			multiple={multiple}
			value={selected.join(', ')}
			isInput={searchable}
			inputValue={query}
			onChangeValue={setQuery}
			onSelect={choose}
		>
			{labels.map((label) => (
				<Option
					key={label}
					value={label}
					label={label}
					multiple={multiple}
					isSelected={selected.includes(label)}
				/>
			))}
			<Option value="disabled" label="Недоступно" disabled />
		</Dropdown>
	);
};
const meta = { title: 'UI/Selection/Dropdown', component: Example } satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Single: Story = {};
export const Multiple: Story = { args: { multiple: true } };
export const Searchable: Story = { args: { searchable: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Skeleton: Story = { render: () => <DropdownSkeleton /> };
