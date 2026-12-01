import type { EditorView } from '@tiptap/pm/view';
import type { Editor } from '@tiptap/react';

import { createPastePlugin } from './createPastePlugin';

test('converts multiline plain text to a code block', () => {
	const insertContent = jest.fn();
	const plugin = createPastePlugin({ commands: { insertContent } } as unknown as Editor);
	const preventDefault = jest.fn();
	const event = {
		preventDefault,
		clipboardData: { getData: (type: string) => (type === 'text/plain' ? '  one\n  two' : '') },
	};
	const view = { state: { selection: { $from: { parent: { type: { name: 'paragraph' } } } } } };
	expect(
		plugin.props.handlePaste?.call(
			plugin,
			view as unknown as EditorView,
			event as unknown as ClipboardEvent,
			{},
		),
	).toBe(true);
	expect(preventDefault).toHaveBeenCalled();
	expect(insertContent).toHaveBeenCalledWith(expect.objectContaining({ type: 'codeBlock' }));
});

test('does not intercept paste in a disabled editor', () => {
	const insertContent = jest.fn();
	const plugin = createPastePlugin({
		isEditable: false,
		commands: { insertContent },
	} as unknown as Editor);
	const event = { preventDefault: jest.fn(), clipboardData: { getData: () => 'a\nb' } };
	expect(plugin.props.handlePaste?.call(plugin, {}, event as unknown as ClipboardEvent, {})).toBe(
		false,
	);
	expect(event.preventDefault).not.toHaveBeenCalled();
	expect(insertContent).not.toHaveBeenCalled();
});
test('preserves indentation remainders and empty lines in multiline paste', () => {
	const insertContent = jest.fn();
	const plugin = createPastePlugin({
		isEditable: true,
		commands: { insertContent },
	} as unknown as Editor);
	const event = {
		preventDefault: jest.fn(),
		clipboardData: {
			getData: (type: string) => (type === 'text/plain' ? '   one\n\n     two' : ''),
		},
	};
	const view = { state: { selection: { $from: { parent: { type: { name: 'paragraph' } } } } } };
	plugin.props.handlePaste?.call(plugin, view, event, {});
	expect(insertContent).toHaveBeenCalledWith(
		expect.objectContaining({ content: [{ type: 'text', text: '\t one\n\n\t\t two' }] }),
	);
});
