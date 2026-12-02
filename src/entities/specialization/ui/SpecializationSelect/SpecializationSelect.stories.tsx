import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';
import { NextIntlClientProvider } from 'next-intl';

import { type FixtureState, SelectorFixtures } from '../../../../../.storybook/selectorFixtures';
import messages from '../../../../../public/locales/ru/specialization.json';
import { SpecializationSelect } from './SpecializationSelect';

const Example = ({
	multiple = false,
	disabled = false,
	state = 'ready',
}: {
	multiple?: boolean;
	disabled?: boolean;
	state?: FixtureState;
}) => {
	const [value, setValue] = useState<number | number[]>(multiple ? [1] : 1);
	return (
		<SelectorFixtures state={state}>
			<NextIntlClientProvider locale="ru" messages={{ specialization: messages }}>
				<SpecializationSelect
					value={value}
					onChange={setValue}
					hasMultiple={multiple}
					disabled={disabled}
				/>
			</NextIntlClientProvider>
		</SelectorFixtures>
	);
};
const meta = { title: 'Entities/SpecializationSelect', component: Example } satisfies Meta<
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

const ControlledExample = () => {
	const [value, setValue] = useState<number[]>([1]);
	return (
		<SelectorFixtures>
			<NextIntlClientProvider locale="ru" messages={{ specialization: messages }}>
				<button type="button" onClick={() => setValue([2])}>
					Выбрать Backend извне
				</button>
				<SpecializationSelect
					value={value}
					selectedSpecializationItems={value}
					onChange={(next) => setValue(Array.isArray(next) ? next : [next])}
					hasMultiple
				/>
			</NextIntlClientProvider>
		</SelectorFixtures>
	);
};
export const ControlledMultiple: Story = { render: () => <ControlledExample /> };
