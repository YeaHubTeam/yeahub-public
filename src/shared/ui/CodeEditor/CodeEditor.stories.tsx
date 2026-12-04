import type { Meta, StoryObj } from '@storybook/nextjs';

import { CodeEditor } from './CodeEditor';

const meta = {
	title: 'UI/Editors/CodeEditor',
	component: CodeEditor,
	parameters: {
		docs: {
			description: {
				component:
					'Демонстрационный редактор: кнопка показывает исходный текст локально, код не выполняется.',
			},
		},
	},
} satisfies Meta<typeof CodeEditor>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
