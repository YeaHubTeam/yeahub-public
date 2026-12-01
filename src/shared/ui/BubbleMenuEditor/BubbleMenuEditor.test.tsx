import { fireEvent, render, screen } from '@testing-library/react';
import type { Editor } from '@tiptap/react';

import { BubbleMenuEditor } from './BubbleMenuEditor';

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('@tiptap/react/menus', () => ({
	BubbleMenu: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
test('formatting controls do not submit forms and focus editor before formatting', () => {
	const focus = jest.fn(),
		bold = jest.fn(),
		run = jest.fn();
	const chain = {
		focus: () => {
			focus();
			return chain;
		},
		toggleBold: () => {
			bold();
			return chain;
		},
		run,
	};
	const editor = {
		chain: () => chain,
		isActive: () => false,
		can: () => ({ undo: () => true, redo: () => true }),
	} as unknown as Editor;
	const submit = jest.fn((event) => event.preventDefault());
	render(
		<form onSubmit={submit}>
			<BubbleMenuEditor editor={editor} />
		</form>,
	);
	fireEvent.click(screen.getByTitle(/edit.about.editor.bold/));
	expect(focus).toHaveBeenCalled();
	expect(bold).toHaveBeenCalled();
	expect(submit).not.toHaveBeenCalled();
});

test('read-only editor has no formatting controls', () => {
	const editor = { isEditable: false } as unknown as Editor;
	const { container } = render(<BubbleMenuEditor editor={editor} />);
	expect(container).toBeEmptyDOMElement();
});

test('real editor preserves selected text when applying bold', () => {
	const { Editor: RealEditor } =
		jest.requireActual<typeof import('@tiptap/react')>('@tiptap/react');
	const StarterKit =
		jest.requireActual<typeof import('@tiptap/starter-kit')>('@tiptap/starter-kit').default;
	const editor = new RealEditor({ extensions: [StarterKit], content: '<p>hello world</p>' });
	editor.commands.setTextSelection({ from: 1, to: 6 });
	render(<BubbleMenuEditor editor={editor} />);
	fireEvent.click(screen.getByTitle(/edit.about.editor.bold/));
	expect(editor.getHTML()).toContain('<strong>hello</strong> world');
	expect(editor.state.selection.from).toBe(1);
	expect(editor.state.selection.to).toBe(6);
	editor.destroy();
});
test('real editor keeps blank lines when converting selection to code', () => {
	const { Editor: RealEditor } =
		jest.requireActual<typeof import('@tiptap/react')>('@tiptap/react');
	const StarterKit =
		jest.requireActual<typeof import('@tiptap/starter-kit')>('@tiptap/starter-kit').default;
	const editor = new RealEditor({
		extensions: [StarterKit],
		content: '<p>one</p><p></p><p>two</p>',
	});
	editor.commands.selectAll();
	render(<BubbleMenuEditor editor={editor} />);
	fireEvent.click(screen.getByTitle('edit.about.editor.code_block'));
	expect(editor.getHTML()).toContain('one\n\ntwo');
	editor.destroy();
});
