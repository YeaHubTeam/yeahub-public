'use client';

import { useState } from 'react';

import { useTranslations } from 'next-intl';

import { Button } from '@/shared/ui/Button';
import { MonacoEditor } from '@/shared/ui/MonacoEditor';
import { Text } from '@/shared/ui/Text';

import styles from './CodeEditor.module.css';

export const CodeEditor = () => {
	const t = useTranslations('translation');
	const [code, setCode] = useState('// type your code here');
	const [output, setOutput] = useState('');

	const handleRunCode = () => {
		// Тут будет логика выполнения кода, пока просто выводим в консоль
		// и можем симулировать какой-то вывод
		setOutput(`${t('code_editor.result')}:\n${code}`);
	};

	return (
		<div className={styles.widget}>
			<Text variant="head1">{t('code_editor.title')}</Text>
			<div className={styles['editor-container']}>
				<MonacoEditor
					height="400px"
					defaultLanguage="javascript"
					defaultValue={code}
					onChange={(value) => setCode(value || '')}
					theme="vs-dark"
				/>
			</div>
			<Button type="button" onClick={handleRunCode}>
				{t('code_editor.run')}
			</Button>
			<div className={styles['output-container']}>
				<pre>{output}</pre>
			</div>
		</div>
	);
};
