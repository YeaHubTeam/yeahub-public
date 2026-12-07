import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';

import { routing } from '../routing';

export const i18Namespace = {
	auth: 'auth',
	profile: 'profile',
	user: 'user',
	docs: 'docs',
	header: 'header',
	footer: 'footer',
	main: 'main',
	questions: 'questions',
	testQuestions: 'testQuestions',
	media: 'media',
	mentor: 'mentor',
	mentorFullstack: 'mentorFullstack',
	mentorWorldwide: 'mentorWorldwide',
	specialization: 'specialization',
	translation: 'translation',
	skill: 'skill',
	avos: 'avos',
	learning: 'learning',
	collection: 'collection',
	company: 'company',
	interviewQuiz: 'interviewQuiz',
	interviewQuizCreate: 'interviewQuizCreate',
	interviewQuizResult: 'interviewQuizResult',
	analytics: 'analytics',
	resources: 'resources',
	landing: 'landing',
	tasks: 'tasks',
	interviewStatistics: 'interviewStatistics',
	subscription: 'subscription',
	vacancies: 'vacancies',
} as const;

export default getRequestConfig(async ({ requestLocale }) => {
	const requested = await requestLocale;
	const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

	const messages = Object.fromEntries(
		await Promise.all(
			Object.values(i18Namespace).map(async (ns) => [
				ns,
				(await import(`public/locales/${locale}/${ns}.json`)).default,
			]),
		),
	);

	return { locale, messages };
});
