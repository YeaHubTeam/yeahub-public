import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';
import { NextIntlClientProvider } from 'next-intl';

import questions from '../../../../public/locales/ru/questions.json';
import translation from '../../../../public/locales/ru/translation.json';
import { KeywordInput } from './KeywordInput';

const Example = ({ disabled = false }: { disabled?: boolean }) => {
	const [value, setValue] = useState<string[]>(['react']);
	return (
		<NextIntlClientProvider locale="ru" messages={{ questions, translation }}>
			<KeywordInput value={value} onChange={setValue} disabled={disabled} />
		</NextIntlClientProvider>
	);
};
const meta = { title: 'UI/Filters/KeywordInput', component: Example } satisfies Meta<
	typeof Example
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {};
export const Disabled: Story = { args: { disabled: true } };
