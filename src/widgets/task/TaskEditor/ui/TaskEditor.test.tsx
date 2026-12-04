import { fireEvent, render, screen } from '@testing-library/react';

import { TaskEditor } from './TaskEditor';

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('@/shared/config', () => ({
	i18Namespace: { translation: 'translation' },
	Translation: {},
}));
jest.mock('@/shared/ui/MonacoEditor', () => ({
	MonacoEditor: ({
		value,
		language,
		onChange,
	}: {
		value: string;
		language: string;
		onChange: (value: string) => void;
	}) => (
		<textarea
			aria-label="editor"
			data-language={language}
			value={value}
			onChange={(event) => onChange(event.target.value)}
		/>
	),
}));
jest.mock('@/entities/programmingLanguage', () => ({
	ProgrammingLanguageSelect: ({
		value,
		onChange,
	}: {
		value: string;
		onChange: (value: string) => void;
	}) => (
		<select aria-label="language" value={value} onChange={(event) => onChange(event.target.value)}>
			<option value="1">JavaScript</option>
			<option value="2">Python</option>
		</select>
	),
}));

test('switches language and updates the task template', () => {
	const languages = [
		{ id: 1, monacoLangId: 'javascript' },
		{ id: 2, monacoLangId: 'python' },
	];
	const structures = [
		{ languageId: 1, solutionStub: 'const x = 1' },
		{ languageId: 2, solutionStub: 'x = 1' },
	];
	render(
		<TaskEditor supportedLanguages={languages as never} taskStructures={structures as never} />,
	);
	expect(screen.getByLabelText('editor')).toHaveAttribute('data-language', 'javascript');
	fireEvent.change(screen.getByLabelText('language'), { target: { value: '2' } });
	expect(screen.getByLabelText('editor')).toHaveAttribute('data-language', 'python');
	expect(screen.getByLabelText('editor')).toHaveValue('x = 1');
});
