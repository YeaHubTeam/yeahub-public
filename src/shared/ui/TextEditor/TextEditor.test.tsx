import * as React from 'react';

import { fireEvent, render, screen } from '@testing-library/react';

import { TextEditor } from './TextEditor';

let editorOptions: {
	onUpdate: (event: { editor: typeof editor }) => void;
	onBlur: (event: { editor: typeof editor }) => void;
	onFocus: (event: { editor: typeof editor }) => void;
};
const setContent = jest.fn();
const setEditable = jest.fn();
const insertText = jest.fn();
const setSelection = jest.fn();
const command = jest.fn((handler: (arg: unknown) => void) =>
	handler({
		tr: { doc: {}, insertText, setSelection },
		state: { selection: { from: 0, to: 5 }, doc: { textBetween: () => '  abc' } },
	}),
);
let currentHtml = '<p>existing</p>';
const editor = {
	isDestroyed: false,
	getHTML: () => currentHtml,
	getText: () => 'existing',
	setEditable,
	isActive: () => true,
	commands: { setContent, command },
};
jest.mock('@tiptap/pm/state', () => ({ TextSelection: { create: () => ({}) } }));
jest.mock('@tiptap/react', () => ({
	useEditor: (options: unknown) => {
		editorOptions = options as typeof editorOptions;
		return editor;
	},
	EditorContent: React.forwardRef(function EditorContentMock(
		_props: unknown,
		ref: React.Ref<HTMLDivElement>,
	) {
		return <div ref={ref} data-testid="editor-content" />;
	}),
}));
jest.mock('@tiptap/starter-kit', () => ({ __esModule: true, default: { configure: () => ({}) } }));
jest.mock('@tiptap/extension-text-align', () => ({
	__esModule: true,
	default: { configure: () => ({}) },
}));
jest.mock('@tiptap/extensions', () => ({ CharacterCount: { extend: () => ({}) } }));
jest.mock('@/shared/libs/textEditor/createCustomCodeBlock', () => ({
	createCustomCodeBlock: () => ({ configure: () => ({}) }),
}));
jest.mock('@/shared/ui/BubbleMenuEditor', () => ({ BubbleMenuEditor: () => null }));
jest.mock('@/shared/libs/textEditor/createPastePlugin', () => ({ createPastePlugin: () => ({}) }));
test('updates external data silently, tracks disabled and invokes callbacks', () => {
	const change = jest.fn(),
		blur = jest.fn(),
		focus = jest.fn(),
		ready = jest.fn();
	const { rerender } = render(
		<TextEditor
			data="<p>First</p>"
			disabled
			limit={20}
			onChange={change}
			onBlur={blur}
			onFocus={focus}
			onReady={ready}
		/>,
	);
	expect(setContent).toHaveBeenCalledWith('<p>First</p>', { emitUpdate: false });
	expect(setEditable).toHaveBeenCalledWith(false, false);
	expect(ready).toHaveBeenCalledWith(editor);
	expect(screen.getByText('8/20')).toBeInTheDocument();
	editorOptions.onUpdate({ editor });
	editorOptions.onBlur({ editor });
	editorOptions.onFocus({ editor });
	expect(change).toHaveBeenCalledWith('<p>existing</p>');
	expect(blur).toHaveBeenCalledWith('<p>existing</p>');
	expect(focus).toHaveBeenCalledWith('<p>existing</p>');
	rerender(<TextEditor data="" onChange={change} />);
	expect(setContent).toHaveBeenLastCalledWith('', { emitUpdate: false });
	expect(setEditable).toHaveBeenLastCalledWith(true, false);
});

test('handles Tab and Shift+Tab in code blocks', () => {
	render(<TextEditor />);
	fireEvent.keyDown(screen.getByTestId('editor-content'), { key: 'Tab' });
	expect(insertText).toHaveBeenLastCalledWith('\t  abc', 0, 5);
	fireEvent.keyDown(screen.getByTestId('editor-content'), { key: 'Tab', shiftKey: true });
	expect(insertText).toHaveBeenLastCalledWith('  abc', 0, 5);
});

test('accepts a previous emitted value after a different external update', () => {
	currentHtml = '<p>A</p>';
	const onChange = jest.fn();
	const { rerender } = render(<TextEditor data="<p>A</p>" onChange={onChange} />);
	editorOptions.onUpdate({ editor });
	setContent.mockClear();
	rerender(<TextEditor data="<p>B</p>" onChange={onChange} />);
	expect(setContent).toHaveBeenLastCalledWith('<p>B</p>', { emitUpdate: false });
	currentHtml = '<p>B</p>';
	setContent.mockClear();
	rerender(<TextEditor data="<p>A</p>" onChange={onChange} />);
	expect(setContent).toHaveBeenLastCalledWith('<p>A</p>', { emitUpdate: false });
	expect(onChange).toHaveBeenCalledTimes(1);
	currentHtml = '<p>existing</p>';
});

test('does not assign an undefined id and preserves numeric zero', () => {
	const { container, rerender } = render(<TextEditor />);
	expect(container.firstElementChild).not.toHaveAttribute('id');
	rerender(<TextEditor id={0} />);
	expect(container.firstElementChild).toHaveAttribute('id', '0');
});
