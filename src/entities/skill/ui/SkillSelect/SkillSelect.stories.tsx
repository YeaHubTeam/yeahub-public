import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';
import { NextIntlClientProvider } from 'next-intl';
import { Controller, useForm, useWatch } from 'react-hook-form';

import { type FixtureState, SelectorFixtures } from '../../../../../.storybook/selectorFixtures';
import skill from '../../../../../public/locales/ru/skill.json';
import { SkillSelect } from './SkillSelect';

const Example = ({
	multiple = true,
	disabled = false,
	state = 'ready',
	parent = true,
	interactiveParent = false,
}: {
	multiple?: boolean;
	disabled?: boolean;
	state?: FixtureState;
	parent?: boolean;
	interactiveParent?: boolean;
}) => {
	const [value, setValue] = useState<number[]>([1]);
	const [parentId, setParentId] = useState(1);
	return (
		<SelectorFixtures state={state}>
			<NextIntlClientProvider locale="ru" messages={{ skill }}>
				{interactiveParent && (
					<button type="button" onClick={() => setParentId((id) => (id === 1 ? 2 : 1))}>
						Родитель: {parentId}
					</button>
				)}
				<SkillSelect
					value={value}
					onChange={setValue}
					selectedSpecializations={parent ? [parentId] : []}
					hasMultiple={multiple}
					disabled={disabled}
				/>
			</NextIntlClientProvider>
		</SelectorFixtures>
	);
};
const meta = { title: 'Entities/SkillSelect', component: Example } satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Multiple: Story = {};
export const Single: Story = { args: { multiple: false } };
export const Disabled: Story = { args: { disabled: true } };
export const MissingParent: Story = { args: { parent: false } };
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

const FormExample = () => {
	const { control } = useForm<{ skills: number[] }>({ defaultValues: { skills: [1] } });
	const selected = useWatch({ control, name: 'skills' });
	return (
		<SelectorFixtures>
			<NextIntlClientProvider locale="ru" messages={{ skill }}>
				<Controller
					name="skills"
					control={control}
					render={({ field }) => (
						<SkillSelect
							value={field.value}
							onChange={field.onChange}
							selectedSpecializations={[1]}
						/>
					)}
				/>
				<output>{JSON.stringify(selected)}</output>
			</NextIntlClientProvider>
		</SelectorFixtures>
	);
};
export const ReactHookForm: Story = { render: () => <FormExample /> };

export const DependentParent: Story = { args: { interactiveParent: true } };
