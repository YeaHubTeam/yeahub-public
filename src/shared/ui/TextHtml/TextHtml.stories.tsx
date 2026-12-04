import type { Meta, StoryObj } from '@storybook/nextjs';

import { TextHtmlSkeleton } from './TextHtml.skeleton';

const meta = {
	title: 'UI/Editors/TextHtml',
	component: TextHtmlSkeleton,
	parameters: {
		docs: {
			description: {
				component:
					'Skeleton серверного TextHtml. Реальное серверное преобразование требует Node.js и отдельно проверяется в приложении; интерактивный вариант представлен в TextHtmlClientSide.',
			},
		},
	},
} satisfies Meta<typeof TextHtmlSkeleton>;
export default meta;
export const Skeleton: StoryObj<typeof meta> = {};
