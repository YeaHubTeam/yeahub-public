'use client';

import dynamic from 'next/dynamic';

import type { EditorProps } from '@monaco-editor/react';

const LocalEditor = dynamic(() => import('./MonacoEditorLocal'), { ssr: false });
export const MonacoEditor = (props: EditorProps) => <LocalEditor {...props} />;
