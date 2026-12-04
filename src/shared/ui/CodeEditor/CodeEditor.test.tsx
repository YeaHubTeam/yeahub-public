import { fireEvent, render, screen } from '@testing-library/react';

import { CodeEditor } from './CodeEditor';

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('@/shared/ui/MonacoEditor', () => ({
	MonacoEditor: ({ onChange }: { onChange: (value: string) => void }) => (
		<textarea aria-label="code" onChange={(event) => onChange(event.target.value)} />
	),
}));
test('shows entered code in the demonstration output', () => {
	render(<CodeEditor />);
	fireEvent.change(screen.getByLabelText('code'), { target: { value: 'const x = 1;' } });
	fireEvent.click(screen.getByRole('button', { name: 'code_editor.run' }));
	expect(screen.getByText(/code_editor.result/)).toHaveTextContent('const x = 1;');
});
