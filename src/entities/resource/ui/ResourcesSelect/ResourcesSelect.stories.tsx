import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';
import { NextIntlClientProvider } from 'next-intl';

import { type FixtureState, SelectorFixtures } from '../../../../../.storybook/selectorFixtures';
import translation from '../../../../../public/locales/ru/translation.json';
import { ResourcesSelect } from './ResourcesSelect';

const Example = ({
	multiple = false,
	disabled = false,
	state = 'ready',
}: {
	multiple?: boolean;
	disabled?: boolean;
	state?: FixtureState;
}) => {
	const [value, setValue] = useState<string | string[]>(multiple ? ['video'] : 'video');
	return (
		<SelectorFixtures state={state}>
			<NextIntlClientProvider locale="ru" messages={{ translation }}>
				<ResourcesSelect
					value={value}
					onChange={setValue}
					hasMultiple={multiple}
					disabled={disabled}
				/>
			</NextIntlClientProvider>
		</SelectorFixtures>
	);
};
const meta = { title: 'Entities/ResourcesSelect', component: Example } satisfies Meta<
	typeof Example
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Single: Story = {};
export const Multiple: Story = { args: { multiple: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Empty: Story = { args: { state: 'empty' } };
export const Loading: Story = { args: { state: 'loading' } };
export const Error: Story = { args: { state: 'error' } };
export const Narrow: Story = {
	decorators: [
		(Story) => (
			<div style={{ width: 240 }}>
				<Story />
			</div>
		),
	],
};
