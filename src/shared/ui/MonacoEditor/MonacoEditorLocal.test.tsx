import { loader } from '@monaco-editor/react';
import { render, screen } from '@testing-library/react';

import MonacoEditorLocal from './MonacoEditorLocal';

jest.mock('monaco-editor', () => ({ editor: {} }));
jest.mock('@monaco-editor/react', () => {
	const EditorMock = ({ path, language }: { path: string; language?: string }) => (
		<div data-testid="monaco" data-path={path} data-language={language} />
	);
	return {
		__esModule: true,
		default: EditorMock,
		loader: { config: jest.fn() },
	};
});
test('configures local Monaco before rendering and isolates default paths', () => {
	render(
		<>
			<MonacoEditorLocal language="javascript" />
			<MonacoEditorLocal language="typescript" />
		</>,
	);
	const editors = screen.getAllByTestId('monaco');
	expect(loader.config).toHaveBeenCalledWith({ monaco: expect.objectContaining({ editor: {} }) });
	expect(editors[0].getAttribute('data-path')).not.toBe(editors[1].getAttribute('data-path'));
	expect(editors[0]).toHaveAttribute('data-language', 'javascript');
	expect(editors[1]).toHaveAttribute('data-language', 'typescript');
});

test('passes an explicit model path and updates controlled language', () => {
	const { rerender } = render(
		<MonacoEditorLocal path="inmemory://explicit/model" language="javascript" />,
	);
	const editor = screen.getByTestId('monaco');
	expect(editor).toHaveAttribute('data-path', 'inmemory://explicit/model');
	rerender(<MonacoEditorLocal path="inmemory://explicit/model" language="typescript" />);
	expect(editor).toHaveAttribute('data-path', 'inmemory://explicit/model');
	expect(editor).toHaveAttribute('data-language', 'typescript');
});
