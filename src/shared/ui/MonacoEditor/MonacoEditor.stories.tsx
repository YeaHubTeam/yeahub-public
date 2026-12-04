import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { MonacoEditor } from './MonacoEditor';

const Example = ({
	language = 'typescript',
	readOnly = false,
}: {
	language?: string;
	readOnly?: boolean;
}) => {
	const [value, setValue] = useState('const answer: number = 42;');
	return (
		<MonacoEditor
			height="320px"
			language={language}
			value={value}
			onChange={(next) => setValue(next ?? '')}
			options={{ readOnly, minimap: { enabled: false } }}
		/>
	);
};
const meta = {
	title: 'UI/Editors/MonacoEditor',
	component: Example,
	argTypes: {
		language: { control: 'select', options: ['typescript', 'javascript', 'json', 'html', 'css'] },
	},
} satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const TypeScript: Story = {};
export const JavaScript: Story = { args: { language: 'javascript' } };
export const Json: Story = { args: { language: 'json' } };
export const Readonly: Story = { args: { readOnly: true } };
