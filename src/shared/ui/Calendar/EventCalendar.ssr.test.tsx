/** @jest-environment node */
import { renderToString } from 'react-dom/server';

import { EventCalendar } from './EventCalendar';

jest.mock('@/shared/config', () => ({ i18Namespace: { translation: 'translation' } }));
jest.mock('next-intl', () => ({
	useLocale: () => 'en-US',
	useTranslations: () => (key: string) => key,
}));
jest.mock('@/shared/libs', () => ({
	useModal: () => ({ isOpen: false, onToggle: () => {}, onClose: () => {} }),
}));

test('server renders a selected range without browser globals', () => {
	expect(typeof window).toBe('undefined');
	const html = renderToString(
		<EventCalendar
			selectedDates={[new Date(2025, 0, 10), new Date(2025, 0, 15)]}
			onDateChange={() => {}}
		/>,
	);
	expect(html).toContain('react-calendar');
	expect(html).toContain('calendar.previousMonth');
});
