import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';
import { Controller, useForm } from 'react-hook-form';

import { makeProtectedSelectorFixture } from '../../../../../.storybook/selectorFixtures';
import { UserSelect } from './UserSelect';

const ready = makeProtectedSelectorFixture('users');
const loading = makeProtectedSelectorFixture('users', 'loading');
const error = makeProtectedSelectorFixture('users', 'error');
const empty = makeProtectedSelectorFixture('users', 'empty');
const meta = {
	title: 'Entities/UserSelect',
	component: UserSelect,
	args: { value: '', onChange: () => {}, read: ready },
} satisfies Meta<typeof UserSelect>;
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
			<button type="button" onClick={() => setValue('550e8400-e29b-41d4-a716-446655440001')}>
				External value
			</button>
			<UserSelect
				value={value}
				onChange={(next) => setValue(next ?? '')}
				disabled={disabled}
				read={read}
			/>
		</>
	);
};
export const Default: Story = { render: () => <Demo /> };
export const Selected: Story = {
	render: () => <Demo initial={'550e8400-e29b-41d4-a716-446655440000'} />,
};
export const Loading: Story = {
	render: () => <Demo state="loading" initial={'550e8400-e29b-41d4-a716-446655440000'} />,
};
export const Error: Story = {
	render: () => <Demo state="error" initial={'550e8400-e29b-41d4-a716-446655440000'} />,
};
export const Empty: Story = {
	render: () => <Demo state="empty" initial={'550e8400-e29b-41d4-a716-446655440000'} />,
};
export const Disabled: Story = {
	render: () => <Demo disabled initial={'550e8400-e29b-41d4-a716-446655440000'} />,
};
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
					<UserSelect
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
	'id' in input ? Promise.resolve({ status: 'error' as const }) : ready({ search: 'Bob' });

export const ExternalValueDuringSearch: Story = {
	render: () => <Demo initial="550e8400-e29b-41d4-a716-446655440000" />,
	parameters: { docs: { description: { story: 'Enter search text, then use External value.' } } },
};
export const SelectedLookupError: Story = {
	render: () => (
		<UserSelect
			value="550e8400-e29b-41d4-a716-446655440000"
			onChange={() => {}}
			read={selectedLookupError}
		/>
	),
};
