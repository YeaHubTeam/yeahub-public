import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { KeywordSelect, type KeywordSelectProps } from './KeywordSelect';
import { KeywordSelectSkeleton } from './KeywordSelect.skeleton';

const useLocalKeywords = ((args: { title?: string }) => ({
	data: {
		data: ['react', 'typescript', 'next.js'].filter((item) =>
			item.includes((args.title || '').toLowerCase()),
		),
	},
	isLoading: false,
})) as unknown as KeywordSelectProps['getKeywordsQuery'];
const Example = ({ disabled = false }: { disabled?: boolean }) => {
	const [value, setValue] = useState<string>();
	return (
		<KeywordSelect
			value={value}
			onChange={setValue}
			disabled={disabled}
			getKeywordsQuery={useLocalKeywords}
		/>
	);
};
const meta = { title: 'UI/Filters/KeywordSelect', component: Example } satisfies Meta<
	typeof Example
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {};
export const Disabled: Story = { args: { disabled: true } };
export const Loading: Story = { render: () => <KeywordSelectSkeleton /> };
