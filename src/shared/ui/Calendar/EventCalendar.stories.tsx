import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';
import { NextIntlClientProvider } from 'next-intl';

import en from '../../../../public/locales/en/translation.json';
import ru from '../../../../public/locales/ru/translation.json';
import { EventCalendar, type EventCalendarVariant, type Value } from './EventCalendar';
import { EventCalendarSkeleton } from './EventCalendar.skeleton';

const sample: Value = [new Date(2025, 0, 10), new Date(2025, 0, 15)];
const Example = ({
	initial = null,
	locale = 'ru',
	variant = 'inline',
}: {
	initial?: Value;
	locale?: 'ru' | 'en';
	variant?: EventCalendarVariant;
}) => {
	const [value, setValue] = useState<Value>(initial);
	return (
		<NextIntlClientProvider locale={locale} messages={{ translation: locale === 'ru' ? ru : en }}>
			<div style={{ position: 'relative', maxWidth: 400 }}>
				<EventCalendar selectedDates={value} onDateChange={setValue} variant={variant} />
			</div>
		</NextIntlClientProvider>
	);
};
const meta = { title: 'UI/EventCalendar', component: Example } satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { initial: null } };
export const SelectedRange: Story = { args: { initial: sample } };
export const InteractiveRange: Story = { args: { initial: sample } };
export const MonthNavigation: Story = { args: { initial: sample } };
export const MobileDrawer: Story = {
	args: { initial: sample, variant: 'responsive' },
	globals: { viewport: { value: 'mobile1', isRotated: false } },
};
export const Skeleton: Story = { render: () => <EventCalendarSkeleton /> };
export const Russian: Story = { args: { initial: sample, locale: 'ru' } };
export const English: Story = { args: { initial: sample, locale: 'en' } };

export const Inline: Story = { args: { initial: sample, variant: 'inline' } };
export const InlineNarrowContainer: Story = {
	args: { initial: sample, variant: 'inline' },
	decorators: [
		(Story) => (
			<div style={{ width: 240 }}>
				<Story />
			</div>
		),
	],
};
export const Drawer: Story = { args: { initial: sample, variant: 'drawer' } };
export const ResponsiveDesktop: Story = {
	args: { initial: sample, variant: 'responsive' },
	globals: { viewport: { value: 'desktop', isRotated: false } },
};
export const ResponsiveMobile: Story = {
	args: { initial: sample, variant: 'responsive' },
	globals: { viewport: { value: 'mobile1', isRotated: false } },
};
export const InlineSkeleton: Story = { render: () => <EventCalendarSkeleton variant="inline" /> };
export const ResponsiveSkeleton: Story = {
	render: () => <EventCalendarSkeleton variant="responsive" />,
};
