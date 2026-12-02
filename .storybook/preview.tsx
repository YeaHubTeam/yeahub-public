import { type ReactNode, useEffect } from 'react';

import type { Preview } from '@storybook/nextjs';
import { NextIntlClientProvider } from 'next-intl';

import translation from '../public/locales/ru/translation.json';
import '../src/app/globals.css';
import { manrope } from '../src/app/styles/font';

const FontScope = ({ children }: { children: ReactNode }) => {
	useEffect(() => {
		const root = document.documentElement;
		const hadClass = root.classList.contains(manrope.variable);
		root.classList.add(manrope.variable);
		return () => {
			if (!hadClass) root.classList.remove(manrope.variable);
		};
	}, []);
	return children;
};

const preview: Preview = {
	globalTypes: {
		theme: {
			description: 'Existing theme',
			toolbar: {
				title: 'Theme',
				items: [
					{ value: 'default', title: 'Default' },
					{ value: 'inverted', title: 'Inverted' },
				],
			},
		},
	},
	initialGlobals: { theme: 'default' },
	parameters: {
		nextjs: { appDirectory: true },
		controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
		backgrounds: { disable: true },
	},
	decorators: [
		(Story, context) => (
			<FontScope>
				<NextIntlClientProvider locale="ru" messages={{ translation }}>
					<div
						className={context.globals.theme === 'inverted' ? 'inverted' : undefined}
						style={{ background: 'var(--background-app)', minHeight: '100vh' }}
					>
						<Story />
						<div id="drawer-root" />
					</div>
				</NextIntlClientProvider>
			</FontScope>
		),
	],
};
export default preview;
