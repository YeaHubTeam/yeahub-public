import type { ReactNode } from 'react';

import { NextIntlClientProvider } from 'next-intl';

import interviewStatistics from '../../public/locales/ru/interviewStatistics.json';
import translation from '../../public/locales/ru/translation.json';

export const StatisticsIntl = ({ children }: { children: ReactNode }) => (
	<NextIntlClientProvider locale="ru" messages={{ interviewStatistics, translation }}>
		{children}
	</NextIntlClientProvider>
);
