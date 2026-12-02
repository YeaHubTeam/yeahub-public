import type { Meta, StoryObj } from '@storybook/nextjs';

import { TextHtmlClientSide } from './TextHtmlClientSide';
import { TextHtmlClientSideSkeleton } from './TextHtmlClientSide.skeleton';

const meta = {
	title: 'UI/Editors/TextHtmlClientSide',
	component: TextHtmlClientSide,
	args: {
		html: '<h2>Заголовок</h2><p>Текст с <strong>форматированием</strong>.</p><pre><code class="language-javascript">const value = 42;</code></pre>',
	},
} satisfies Meta<typeof TextHtmlClientSide>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const UntrustedMarkup: Story = {
	args: {
		html: '<p>Пользовательский текст</p><p onclick="alert(1)">Событие удаляется</p><script>alert(1)</script>',
	},
};
export const WithoutCopy: Story = { args: { disableCodeCopy: true } };
export const Skeleton: Story = { render: () => <TextHtmlClientSideSkeleton /> };
