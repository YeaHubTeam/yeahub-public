import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { TextEditor } from './TextEditor';

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('@/shared/ui/BubbleMenuEditor', () => ({ BubbleMenuEditor: () => null }));

test('real editor exposes read-only semantics and synchronizes external content', async () => {
	const change = jest.fn();
	const { rerender } = render(
		<TextEditor
			data="<p>First</p>"
			disabled
			ariaLabel="Description"
			ariaDescribedBy="error"
			onChange={change}
		/>,
	);
	const editor = await screen.findByRole('textbox', { name: 'Description' });
	await waitFor(() => expect(editor).toHaveTextContent('First'));
	expect(editor).toHaveAttribute('aria-readonly', 'true');
	expect(editor).toHaveAttribute('aria-describedby', 'error');
	rerender(
		<TextEditor
			data="<p>Second</p>"
			disabled
			ariaLabel="Description"
			ariaDescribedBy="error"
			onChange={change}
		/>,
	);
	await waitFor(() => expect(editor).toHaveTextContent('Second'));
	expect(change).not.toHaveBeenCalled();
});
test('real editors have distinct DOM and update character count', async () => {
	const { rerender } = render(
		<>
			<TextEditor data="<p>abc</p>" limit={10} ariaLabel="First" />
			<TextEditor data="<p>xyz</p>" ariaLabel="Second" />
		</>,
	);
	const first = await screen.findByRole('textbox', { name: 'First' });
	const second = await screen.findByRole('textbox', { name: 'Second' });
	expect(first).not.toBe(second);
	await waitFor(() => expect(screen.getByText('3/10')).toBeInTheDocument());
	rerender(
		<>
			<TextEditor data="<p>abc</p>" limit={20} ariaLabel="First" />
			<TextEditor data="<p>xyz</p>" ariaLabel="Second" />
		</>,
	);
	await waitFor(() => expect(screen.getByText('3/20')).toBeInTheDocument());
});

test('real read-only editor does not intercept Tab in code blocks', async () => {
	const { rerender } = render(
		<TextEditor data={'<pre><code>one</code></pre>'} ariaLabel="Code" disabled />,
	);
	const content = await screen.findByRole('textbox', { name: 'Code' });
	await waitFor(() => expect(content).toHaveTextContent('one'));
	const before = content.textContent;
	fireEvent.keyDown(content, { key: 'Tab' });
	expect(content.textContent).toBe(before);
	rerender(<TextEditor data={'<pre><code>two</code></pre>'} ariaLabel="Code" disabled />);
	await waitFor(() => expect(content).toHaveTextContent('two'));
});
test('uses the latest callback when the editor changes', async () => {
	const first = jest.fn();
	const second = jest.fn();
	let instance: import('@tiptap/react').Editor | undefined;
	const onReady = (editor: import('@tiptap/react').Editor) => {
		instance = editor;
	};
	const { rerender } = render(
		<TextEditor data="<p>First</p>" onChange={first} onReady={onReady} />,
	);
	await waitFor(() => expect(instance).toBeDefined());
	rerender(<TextEditor data="<p>First</p>" onChange={second} onReady={onReady} />);
	act(() => {
		instance!.commands.insertContent('x');
	});
	expect(first).not.toHaveBeenCalled();
	expect(second).toHaveBeenCalledTimes(1);
});

test('changing limit preserves local edits, editor instance, selection and undo history', async () => {
	let instance: import('@tiptap/react').Editor | undefined;
	const onReady = (value: import('@tiptap/react').Editor) => {
		instance = value;
	};
	const { rerender } = render(<TextEditor data="<p>base</p>" limit={30} onReady={onReady} />);
	await waitFor(() => expect(instance?.getText()).toBe('base'));
	const original = instance!;
	act(() => {
		original.commands.setTextSelection(5);
		original.commands.insertContent(' edit');
	});
	const selection = original.state.selection.from;
	expect(original.can().undo()).toBe(true);
	rerender(<TextEditor data="<p>base</p>" limit={40} onReady={onReady} />);
	await waitFor(() => expect(screen.getByText('9/40')).toBeInTheDocument());
	expect(instance).toBe(original);
	expect(instance?.getText()).toBe('base edit');
	expect(instance?.state.selection.from).toBe(selection);
	expect(original.can().undo()).toBe(true);
	rerender(<TextEditor data="<p>base</p>" limit={9} onReady={onReady} />);
	act(() => {
		original.commands.insertContent('x');
	});
	expect(original.getText()).toBe('base edit');
});
test('controlled echo of formatted HTML does not reset content or selection', async () => {
	let instance: import('@tiptap/react').Editor | undefined;
	const onReady = (value: import('@tiptap/react').Editor) => {
		instance = value;
	};
	const change = jest.fn();
	const { rerender } = render(
		<TextEditor data="<p>start</p>" onChange={change} onReady={onReady} />,
	);
	await waitFor(() => expect(instance?.getText()).toBe('start'));
	const editor = instance!;
	act(() => {
		editor.commands.setContent(
			'<p><code>inline</code></p><pre><code class="language-javascript">const x = 1;</code></pre>',
		);
	});
	const emitted = change.mock.lastCall?.[0] as string;
	expect(emitted).toContain('<code');
	const setContent = jest.spyOn(editor.commands, 'setContent');
	const selection = editor.state.selection.from;
	rerender(<TextEditor data={emitted} onChange={change} onReady={onReady} />);
	expect(setContent).not.toHaveBeenCalled();
	expect(editor.state.selection.from).toBe(selection);
});
