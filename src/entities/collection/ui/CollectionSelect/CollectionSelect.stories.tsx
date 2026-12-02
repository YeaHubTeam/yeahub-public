import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';
import { Controller, useForm } from 'react-hook-form';

import { makeProtectedSelectorFixture } from '../../../../../.storybook/selectorFixtures';
import { CollectionSelect } from './CollectionSelect';

const ready = makeProtectedSelectorFixture('collections');
const loading = makeProtectedSelectorFixture('collections', 'loading');
const error = makeProtectedSelectorFixture('collections', 'error');
const empty = makeProtectedSelectorFixture('collections', 'empty');
const meta = {
	title: 'Entities/CollectionSelect',
	component: CollectionSelect,
	args: { value: '', onChange: () => {}, read: ready },
} satisfies Meta<typeof CollectionSelect>;
export default meta;
type Story = StoryObj<typeof meta>;
const Demo = ({
	state = 'ready',
	disabled = false,
	initial = '',
}: {
	state?: 'ready' | 'loading' | 'error' | 'empty';
	disabled?: boolean;
	initial?: string;
}) => {
	const [value, setValue] = useState(initial);
	const read = { ready, loading, error, empty }[state];
	return (
		<>
			<button type="button" onClick={() => setValue('2')}>
				External value
			</button>
			<CollectionSelect
				value={value}
				onChange={(next) => setValue(next ?? '')}
				disabled={disabled}
				read={read}
			/>
		</>
	);
};
export const Default: Story = { render: () => <Demo /> };
export const Selected: Story = { render: () => <Demo initial={'1'} /> };
export const Loading: Story = { render: () => <Demo state="loading" initial={'1'} /> };
export const Error: Story = { render: () => <Demo state="error" initial={'1'} /> };
export const Empty: Story = { render: () => <Demo state="empty" initial={'1'} /> };
export const Disabled: Story = { render: () => <Demo disabled initial={'1'} /> };
export const Narrow: Story = {
	render: () => (
		<div style={{ maxWidth: 240 }}>
			<Demo />
		</div>
	),
};
export const Form: Story = {
	render: function FormStory() {
		const { control } = useForm({ defaultValues: { selected: '' } });
		return (
			<Controller
				control={control}
				name="selected"
				render={({ field }) => (
					<CollectionSelect
						value={field.value}
						onChange={(next) => field.onChange(next ?? '')}
						read={ready}
					/>
				)}
			/>
		);
	},
};

const selectedLookupError = (input: { id: string } | { search: string }) =>
	'id' in input ? Promise.resolve({ status: 'error' as const }) : ready({ search: 'Backend' });

export const ClearSearch: Story = {
	render: () => <Demo initial="1" />,
	parameters: {
		docs: {
			description: { story: 'Enter a query and clear it; the selected collection remains.' },
		},
	},
};
export const SelectedLookupError: Story = {
	render: () => <CollectionSelect value="1" onChange={() => {}} read={selectedLookupError} />,
};
