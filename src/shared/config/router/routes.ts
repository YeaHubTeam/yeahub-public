export const ROUTES = {
	appRoute: '/',
	profile: { page: '/profile' },
	auth: {
		login: {
			route: 'login',
			page: '/auth/login',
		},
		'forgot-password': {
			page: '/auth/forgot-password',
		},
		register: {
			route: 'register',
			page: '/auth/register',
		},
	},
	login: `${process.env.NEXT_PUBLIC_APP_SITE_URL}auth/login`,
	register: `${process.env.NEXT_PUBLIC_APP_SITE_URL}auth/register`,
	questions: {
		route: 'questions',
		page: '/questions/:specialization',
		detail: {
			route: 'questions/:specialization/:slug',
			page: '/:locale/questions/:specialization/:slug',
		},
	},
	testQuestions: {
		route: 'test-questions',
		page: '/test-questions/:specialization',
		detail: {
			route: 'test-questions/:specialization/:slug',
			page: '/:locale/test-questions/:specialization/:slug',
		},
	},
	resources: {
		route: 'resources',
		page: '/resources/:specialization',
	},
	specializations: {
		route: 'specializations',
		page: '/specializations',
		detail: {
			route: 'specializations/:specializationSlug',
			page: '/specializations/:specializationSlug',
		},
	},
	interview: {
		route: 'interview',
		page: '/interview',
		questions: {
			route: 'questions',
			page: process.env.NEXT_PUBLIC_APP_SITE_URL + 'interview/questions',
		},
	},
	users: {
		page: process.env.NEXT_PUBLIC_APP_SITE_URL + 'users/',
	},
	collections: {
		route: 'collections',
		page: '/collections/:specialization',
		detail: {
			route: 'collections/:specialization/:slug',
			page: '/:locale/collections/:specialization/:slug',
		},
	},
	hhAnalytics: {
		route: 'hh-analytics',
		page: '/hh-analytics',
	},
	tasks: {
		route: 'tasks',
		page: '/tasks',
		external: {
			page: process.env.NEXT_PUBLIC_APP_SITE_URL + 'tasks?page=1',
			detail: {
				page: '/tasks/:slug',
				platformPage: process.env.NEXT_PUBLIC_APP_SITE_URL + 'tasks/:taskId',
			},
		},
	},
	settings: {
		route: 'settings',
		page: '/settings',
	},
	avos: {
		route: 'avos',
		page: '/avos',
	},
	quiz: {
		route: 'quiz',
		page: '/quiz',
		new: {
			route: 'new',
			page: '/quiz/new',
		},
		result: {
			route: 'result',
			page: '/quiz/result',
		},
	},
	learning: {
		route: 'learning',
		page: '/learning',
	},
	mentor: {
		route: 'mentor',
		page: '/mentor',
		telegram: 'https://t.me/ruslan_kuyanets',
		yeaHubSite: 'https://yeahub.ru',
		yeaHubGithub: 'https://github.com/YeaHubTeam',
		experience: 'https://t.me/reactify_IT/1489',
		community: 'https://t.me/+R_GawEiT-sMzNjYy',
		news: 'https://t.me/mentor_reactify',
		youtube: 'https://www.youtube.com/@reactify-it',
		youtubeVideo: 'https://youtu.be/ZIl3kHEL0XQ?si=PPP9uOtRTlQlM6Pn',
		telegramChannel: 'https://t.me/reactify_IT',
		honesty: 'https://t.me/mentor_reactify/389',
		internship: 'https://t.me/mentor_reactify/348',
		meetup: 'https://t.me/mentor_reactify/376',
	},
	'mentor-fullstack': {
		route: 'mentor-fullstack',
		page: '/mentor-fullstack',
	},
	'mentor-worldwide': {
		route: 'mentor-worldwide',
		page: '/mentor-worldwide',
	},
	wiki: {
		questions: {
			page: process.env.NEXT_PUBLIC_APP_SITE_URL + 'wiki/questions/:questionId',
		},
	},
	vacancies: {
		route: 'vacancies',
		page: '/vacancies/:specialization',
		detail: {
			route: 'vacancies/:specialization/:vacancyId',
			page: '/:locale/vacancies/:specialization/:vacancyId',
		},
	},
} as const;
