import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';
import { NextIntlClientProvider } from 'next-intl';

import { type FixtureState, SelectorFixtures } from '../../../../../.storybook/selectorFixtures';
import company from '../../../../../public/locales/ru/company.json';
import { CompaniesSelect } from './CompaniesSelect';

const Example = ({
	multiple = false,
	disabled = false,
	serverSearch = false,
	state = 'ready',
	initialEmpty = false,
}: {
	multiple?: boolean;
	disabled?: boolean;
	serverSearch?: boolean;
	state?: FixtureState;
	initialEmpty?: boolean;
}) => {
	const [value, setValue] = useState<string | string[] | undefined>(
		initialEmpty ? (multiple ? [] : undefined) : multiple ? ['one'] : 'one',
	);
	return (
		<SelectorFixtures state={state}>
			<NextIntlClientProvider locale="ru" messages={{ company }}>
				<CompaniesSelect
					value={value}
					onChange={setValue}
					hasMultiple={multiple}
					disabled={disabled}
					serverSearch={serverSearch}
				/>
			</NextIntlClientProvider>
		</SelectorFixtures>
	);
};
const meta = { title: 'Entities/CompaniesSelect', component: Example } satisfies Meta<
	typeof Example
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Single: Story = {};
export const Multiple: Story = { args: { multiple: true } };
export const ServerSearch: Story = { args: { serverSearch: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Empty: Story = { args: { serverSearch: true, state: 'empty' } };
export const Loading: Story = { args: { serverSearch: true, state: 'loading' } };
export const Error: Story = { args: { serverSearch: true, state: 'error' } };
export const Narrow: Story = {
	decorators: [
		(Story) => (
			<div style={{ width: 240 }}>
				<Story />
			</div>
		),
	],
};

export const ServerSearchSingle: Story = { args: { serverSearch: true } };
export const ServerSearchMultiple: Story = { args: { serverSearch: true, multiple: true } };
export const SearchByLegalName: Story = {
	args: { serverSearch: true, initialEmpty: true },
	parameters: {
		docs: {
			description: { story: 'Найдите YeaWork: юридическое имя отличается от названия YeaHub.' },
		},
	},
};
export const SelectFromDifferentResults: Story = {
	args: { serverSearch: true, multiple: true, initialEmpty: true },
	parameters: {
		docs: {
			description: {
				story: 'Последовательно найдите YeaWork и Example LLC и выберите обе компании.',
			},
		},
	},
};
export const MultipleLoadingWithSelection: Story = {
	args: { serverSearch: true, multiple: true, state: 'loading' },
};
export const MultipleErrorWithSelection: Story = {
	args: { serverSearch: true, multiple: true, state: 'error' },
};
export const MultipleEmptyWithSelection: Story = {
	args: { serverSearch: true, multiple: true, state: 'empty' },
};
