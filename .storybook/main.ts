import type { StorybookConfig } from '@storybook/nextjs';
import path from 'node:path';

const config: StorybookConfig = {
	stories: [
		'./foundations/*.stories.@(ts|tsx)',
		'../src/shared/ui/**/*.stories.@(ts|tsx)',
		'../src/widgets/ManagementLayout/**/*.stories.@(ts|tsx)',
		'../src/app/_ui/DashboardLayout/**/*.stories.@(ts|tsx)',
		'../src/entities/specialization/ui/SpecializationSelect/*.stories.@(ts|tsx)',
		'../src/entities/skill/ui/SkillSelect/*.stories.@(ts|tsx)',
		'../src/entities/topic/ui/TopicSelect/*.stories.@(ts|tsx)',
		'../src/entities/resource/ui/ResourcesSelect/*.stories.@(ts|tsx)',
		'../src/entities/company/ui/CompanySelect/*.stories.@(ts|tsx)',
		'../src/entities/user/ui/UserSelect/*.stories.@(ts|tsx)',
		'../src/entities/collection/ui/CollectionSelect/*.stories.@(ts|tsx)',
		'../src/entities/task/ui/ChooseTasksDrawer/*.stories.@(ts|tsx)',
		'../src/entities/question/ui/ChooseQuestionsDrawer/*.stories.@(ts|tsx)',
	],
	addons: ['@storybook/addon-docs', '@storybook/addon-links'],
	framework: { name: '@storybook/nextjs', options: {} },
	staticDirs: ['../public', { from: '../src/app/styles/fonts', to: '/src/app/styles/fonts' }],
	core: { disableTelemetry: true },
	webpackFinal: (webpackConfig) => {
		webpackConfig.resolve = webpackConfig.resolve || {};
		webpackConfig.resolve.alias = {
			...webpackConfig.resolve.alias,
			'@': path.resolve(process.cwd(), 'src'),
			public: path.resolve(process.cwd(), 'public'),
		};
		for (const rule of webpackConfig.module?.rules || []) {
			if (
				typeof rule === 'object' &&
				rule &&
				rule.test instanceof RegExp &&
				rule.test.test('image.svg') &&
				!(rule.issuer instanceof RegExp && rule.issuer.test('style.css'))
			) {
				rule.exclude = [
					...(Array.isArray(rule.exclude) ? rule.exclude : rule.exclude ? [rule.exclude] : []),
					/\.svg$/i,
				];
			}
		}
		webpackConfig.module?.rules?.push({
			test: /[\\/]src[\\/]shared[\\/]config[\\/]i18n[\\/]i18n\.ts$/,
			resolve: {
				alias: { 'next-intl/server$': path.resolve(process.cwd(), '.storybook/i18n-server.ts') },
			},
		});
		webpackConfig.module?.rules?.push({
			test: /\.svg$/i,
			issuer: /\.[jt]sx?$/,
			use: ['@svgr/webpack'],
		});
		return Promise.resolve(webpackConfig);
	},
};

export default config;
