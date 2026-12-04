'use client';

import { useEffect } from 'react';

import { useLocale, useTranslations } from 'next-intl';
import { Calendar } from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

import { useModal } from '@/shared/libs';
import { Card } from '@/shared/ui/Card';
import { Drawer } from '@/shared/ui/Drawer';
import { Icon } from '@/shared/ui/Icon';
import { IconButton } from '@/shared/ui/IconButton';

import './EventCalendar.css';

type ValuePiece = Date | null;
export type Value = ValuePiece | [ValuePiece, ValuePiece];
export type EventCalendarVariant = 'inline' | 'drawer' | 'responsive';
export interface EventCalendarProps {
	variant?: EventCalendarVariant;
	selectedDates: Value;
	onDateChange: (dates: Value) => void;
}

export const EventCalendar = ({
	selectedDates,
	onDateChange,
	variant = 'responsive',
}: EventCalendarProps) => {
	const t = useTranslations('translation');
	const locale = useLocale();
	const { isOpen, onToggle, onClose } = useModal();
	useEffect(() => {
		if (!isOpen || variant !== 'responsive' || typeof window.matchMedia !== 'function') return;
		const media = window.matchMedia('(min-width: 1280px)');
		const closeOnDesktop = (event: MediaQueryListEvent) => {
			if (event.matches) onClose();
		};
		if (media.matches) onClose();
		media.addEventListener('change', closeOnDesktop);
		return () => media.removeEventListener('change', closeOnDesktop);
	}, [isOpen, onClose, variant]);
	useEffect(() => {
		if (variant === 'inline' && isOpen) onClose();
	}, [variant, isOpen, onClose]);
	const calendar = () => (
		<Card className={`yh-calendar-block yh-calendar-block-${variant}`}>
			<Calendar
				locale={locale}
				value={selectedDates}
				onChange={onDateChange}
				showNeighboringMonth={false}
				prevLabel={<Icon icon="altArrowLeft" size={24} color="black-600" />}
				nextLabel={<Icon icon="altArrowRight" size={24} color="black-600" />}
				prevAriaLabel={t('calendar.previousMonth')}
				nextAriaLabel={t('calendar.nextMonth')}
				prev2Label={null}
				next2Label={null}
				selectRange
			/>
		</Card>
	);
	return (
		<>
			{variant !== 'inline' && (
				<div className={`yh-calendar-trigger yh-calendar-trigger-${variant}`}>
					<IconButton
						type="button"
						className={isOpen ? 'active' : ''}
						aria-label={t('calendar.open')}
						form="square"
						icon={<Icon icon="calendar" color="black-600" size={20} />}
						size="small"
						variant="tertiary"
						onClick={onToggle}
					/>
					<Drawer isOpen={isOpen} onClose={onClose} className="yh-calendar-drawer" hasCloseButton>
						{calendar()}
					</Drawer>
				</div>
			)}
			{variant !== 'drawer' && (
				<div className={`yh-calendar-inline yh-calendar-inline-${variant}`}>{calendar()}</div>
			)}
		</>
	);
};
