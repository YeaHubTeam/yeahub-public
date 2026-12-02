'use client';

import { useId } from 'react';

import Editor, { loader } from '@monaco-editor/react';
import type { EditorProps } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';

self.MonacoEnvironment = {
	getWorker(_workerId: string, label: string) {
		if (label === 'json')
			return new Worker(
				new URL('monaco-editor/esm/vs/language/json/json.worker.js', import.meta.url),
			);
		if (label === 'css' || label === 'scss' || label === 'less')
			return new Worker(
				new URL('monaco-editor/esm/vs/language/css/css.worker.js', import.meta.url),
			);
		if (label === 'html' || label === 'handlebars' || label === 'razor')
			return new Worker(
				new URL('monaco-editor/esm/vs/language/html/html.worker.js', import.meta.url),
			);
		if (label === 'typescript' || label === 'javascript')
			return new Worker(
				new URL('monaco-editor/esm/vs/language/typescript/ts.worker.js', import.meta.url),
			);
		return new Worker(new URL('monaco-editor/esm/vs/editor/editor.worker.js', import.meta.url));
	},
};
loader.config({ monaco });
const MonacoEditorLocal = (props: EditorProps) => {
	const id = useId();
	return <Editor {...props} path={props.path ?? `inmemory://editor/${encodeURIComponent(id)}`} />;
};

export default MonacoEditorLocal;
