import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { TextEditor } from './TextEditor';
import { TextEditorSkeleton } from './TextEditor.skeleton';

const meta = {
	title: 'UI/Editors/TextEditor',
	component: TextEditor,
	parameters: {
		layout: 'centered',
	},
	tags: ['autodocs'],
	argTypes: {
		data: { control: 'text' },
		isInline: { control: 'boolean' },
		disabled: { control: 'boolean' },
	},
} satisfies Meta<typeof TextEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

const defaultContent = `
<h1>Заголовок H1</h1>
<h2>Заголовок H2</h2>
<h3>Заголовок H3</h3>
<h4>Заголовок H4</h4>
<h5>Заголовок H5</h5>
<h6>Заголовок H6</h6>
<p>Обычный параграф текста с <strong>жирным</strong>, <em>курсивом</em> и <u>подчеркнутым</u> текстом.</p>

<ul>
  <li>Маркированный список</li>
  <li>С вложенным списком
    <ul>
      <li>Вложенный элемент 1</li>
      <li>Вложенный элемент 2</li>
    </ul>
  </li>
</ul>

<ol>
  <li>Нумерованный список</li>
  <li>С вложенным списком
    <ol>
      <li>Вложенный элемент 1</li>
      <li>Вложенный элемент 2</li>
    </ol>
  </li>
</ol>

<pre><code class="language-typescript">// Пример кода с подсветкой синтаксиса и скроллбаром
interface User {
	id: number;
	name: string;
	email: string;
}

const user: User = {
	id: 1,
	name: "John Doe",
	email: "john@example.com"
};

// Дополнительные строки для демонстрации скроллбара
function fetchUsers(): Promise<User[]> {
	return Promise.resolve([user]);
}

async function displayUsers() {
	try {
		const users = await fetchUsers();
	} catch (error) {
		console.error('Ошибка при загрузке пользователей:', error);
	}
}</code></pre>
`;

export const Default: Story = {
	args: {
		data: defaultContent,
	},
};

export const Inline: Story = {
	args: {
		data: '<p>Инлайн редактор для небольших текстов</p>',
		isInline: true,
	},
};

export const Disabled: Story = {
	args: {
		data: defaultContent,
		disabled: true,
	},
};

export const Limited: Story = {
	args: { data: '<p>Текст с ограничением</p>', limit: 120, ariaLabel: 'Редактор с ограничением' },
};

export const Skeleton: Story = { render: () => <TextEditorSkeleton /> };

export const Controlled: Story = {
	render: function Render() {
		const [html, setHtml] = useState('<p>Измените текст <strong>жирным</strong></p>');
		return (
			<div>
				<TextEditor data={html} onChange={setHtml} ariaLabel="Редактор" />
				<pre>{html}</pre>
			</div>
		);
	},
};
