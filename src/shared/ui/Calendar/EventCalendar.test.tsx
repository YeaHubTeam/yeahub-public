import { act, useState } from 'react';

import { fireEvent, render, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

import { EventCalendar, type Value } from './EventCalendar';
import { EventCalendarSkeleton } from './EventCalendar.skeleton';

jest.mock('@/shared/config', () => ({ i18Namespace: { translation: 'translation' } }));

let mockLocale = 'en-US';
jest.mock('next-intl', () => ({
	useLocale: () => mockLocale,
	useTranslations: () => (key: string) =>
		(mockLocale === 'ru'
			? {
					'calendar.previousMonth': 'Предыдущий месяц',
					'calendar.nextMonth': 'Следующий месяц',
					'calendar.open': 'Открыть календарь',
				}
			: {
					'calendar.previousMonth': 'Previous month',
					'calendar.nextMonth': 'Next month',
					'calendar.open': 'Open calendar',
				})[key] ?? key,
}));
jest.mock('@/shared/libs', () => ({
	useModal: () => {
		const [isOpen, setOpen] = useState(false);
		return { isOpen, onToggle: () => setOpen(!isOpen), onClose: () => setOpen(false) };
	},
}));

const initial: Value = [new Date(2025, 0, 10), new Date(2025, 0, 15)];

test('renders empty and controlled range, and follows external updates', () => {
	const onDateChange = jest.fn();
	const { rerender, container } = render(
		<EventCalendar selectedDates={null} onDateChange={onDateChange} />,
	);
	expect(container.querySelector('.react-calendar')).toBeInTheDocument();
	rerender(<EventCalendar selectedDates={initial} onDateChange={onDateChange} />);
	expect(container.querySelectorAll('.react-calendar__tile--range')).toHaveLength(6);
	rerender(
		<EventCalendar
			selectedDates={[new Date(2025, 0, 20), new Date(2025, 0, 22)]}
			onDateChange={onDateChange}
		/>,
	);
	expect(container.querySelectorAll('.react-calendar__tile--range')).toHaveLength(3);
});

test('selects a range using the real calendar and navigates months', () => {
	const onDateChange = jest.fn();
	const { container } = render(
		<EventCalendar selectedDates={initial} onDateChange={onDateChange} />,
	);
	const calendar = container.querySelector('.react-calendar') as HTMLElement;
	fireEvent.click(within(calendar).getByRole('button', { name: /january 20, 2025/i }));
	fireEvent.click(within(calendar).getByRole('button', { name: /january 22, 2025/i }));
	expect(onDateChange).toHaveBeenCalledWith(
		[new Date(2025, 0, 20), new Date(2025, 0, 22, 23, 59, 59, 999)],
		expect.anything(),
	);
	fireEvent.click(within(calendar).getByRole('button', { name: 'Next month' }));
	expect(within(calendar).getByText(/february 2025/i)).toBeInTheDocument();
});

test('opens and closes the responsive drawer with named navigation', () => {
	render(<EventCalendar selectedDates={initial} onDateChange={jest.fn()} />);
	fireEvent.click(screen.getByRole('button', { name: 'Open calendar' }));
	const dialog = screen.getByRole('dialog');
	expect(within(dialog).getByRole('button', { name: 'Previous month' })).toBeInTheDocument();
	fireEvent.keyDown(document, { key: 'Escape' });
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('renders the skeleton', () => {
	const { container } = render(<EventCalendarSkeleton />);
	expect(container.querySelectorAll('[data-testid]').length).toBeGreaterThan(0);
});

test('hydrates a fixed controlled range without recoverable mismatch', () => {
	const component = <EventCalendar selectedDates={initial} onDateChange={jest.fn()} />;
	const container = document.createElement('div');
	container.innerHTML = renderToString(component);
	document.body.appendChild(container);
	const onRecoverableError = jest.fn();
	let root: ReturnType<typeof hydrateRoot>;
	act(() => {
		root = hydrateRoot(container, component, { onRecoverableError });
	});
	expect(onRecoverableError).not.toHaveBeenCalled();
	act(() => {
		root.unmount();
	});
	container.remove();
});

test('exposes Russian calendar controls', () => {
	mockLocale = 'ru';
	try {
		render(<EventCalendar selectedDates={initial} onDateChange={jest.fn()} />);
		expect(screen.getByRole('button', { name: 'Открыть календарь' })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Предыдущий месяц' })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Следующий месяц' })).toBeInTheDocument();
	} finally {
		mockLocale = 'en-US';
	}
});

test('closes the drawer on desktop resize, releases scroll lock and preserves selection', () => {
	const original = Object.getOwnPropertyDescriptor(window, 'matchMedia');
	const listeners = new Set<(event: MediaQueryListEvent) => void>();
	let desktop = false;
	const media = {
		get matches() {
			return desktop;
		},
		addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) =>
			listeners.add(listener),
		removeEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) =>
			listeners.delete(listener),
	};
	Object.defineProperty(window, 'matchMedia', { configurable: true, value: () => media });
	const previousOverflow = document.body.style.overflow;
	try {
		const onDateChange = jest.fn();
		const { container, unmount } = render(
			<EventCalendar selectedDates={initial} onDateChange={onDateChange} />,
		);
		fireEvent.click(screen.getByRole('button', { name: 'Open calendar' }));
		expect(screen.getByRole('dialog')).toBeInTheDocument();
		expect(document.body.style.overflow).toBe('hidden');
		desktop = true;
		act(() => {
			for (const listener of [...listeners]) listener({ matches: true } as MediaQueryListEvent);
		});
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		expect(document.body.style.overflow).toBe(previousOverflow);
		expect(
			container.querySelectorAll('.yh-calendar-inline .react-calendar__tile--range'),
		).toHaveLength(6);
		expect(onDateChange).not.toHaveBeenCalled();
		desktop = false;
		act(() => {
			for (const listener of [...listeners]) listener({ matches: false } as MediaQueryListEvent);
		});
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		unmount();
		expect(listeners.size).toBe(0);
	} finally {
		if (original) Object.defineProperty(window, 'matchMedia', original);
		else Reflect.deleteProperty(window, 'matchMedia');
	}
});

test('inline renders only the controlled calendar and the skeleton stays inline', () => {
	const { container, rerender } = render(
		<EventCalendar variant="inline" selectedDates={initial} onDateChange={jest.fn()} />,
	);
	expect(screen.queryByRole('button', { name: 'Open calendar' })).not.toBeInTheDocument();
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	expect(container.querySelector('.yh-calendar-inline-inline')).toBeInTheDocument();
	expect(container.querySelectorAll('.react-calendar__tile--range')).toHaveLength(6);
	rerender(<EventCalendarSkeleton variant="inline" />);
	expect(container.querySelector('.yh-calendar-inline-inline')).toBeInTheDocument();
	expect(container.querySelector('.yh-calendar-inline-responsive')).not.toBeInTheDocument();
});

test('drawer remains open on viewport changes and switching to inline releases scroll lock', () => {
	const previous = Object.getOwnPropertyDescriptor(window, 'matchMedia');
	const listeners = new Set<(event: MediaQueryListEvent) => void>();
	const media = {
		matches: false,
		addEventListener: (_: string, fn: (event: MediaQueryListEvent) => void) => listeners.add(fn),
		removeEventListener: (_: string, fn: (event: MediaQueryListEvent) => void) =>
			listeners.delete(fn),
	};
	Object.defineProperty(window, 'matchMedia', { configurable: true, value: () => media });
	const overflow = document.body.style.overflow;
	try {
		const onDateChange = jest.fn();
		const { container, rerender, unmount } = render(
			<EventCalendar variant="drawer" selectedDates={initial} onDateChange={onDateChange} />,
		);
		expect(container.querySelector('.yh-calendar-inline')).not.toBeInTheDocument();
		fireEvent.click(screen.getByRole('button', { name: 'Open calendar' }));
		expect(screen.getByRole('dialog')).toBeInTheDocument();
		expect(document.body.style.overflow).toBe('hidden');
		act(() => {
			for (const listener of [...listeners]) listener({ matches: true } as MediaQueryListEvent);
		});
		expect(screen.getByRole('dialog')).toBeInTheDocument();
		rerender(
			<EventCalendar variant="inline" selectedDates={initial} onDateChange={onDateChange} />,
		);
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		expect(document.body.style.overflow).toBe(overflow);
		expect(container.querySelectorAll('.react-calendar__tile--range')).toHaveLength(6);
		rerender(
			<EventCalendar variant="drawer" selectedDates={initial} onDateChange={onDateChange} />,
		);
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		expect(onDateChange).not.toHaveBeenCalled();
		unmount();
		expect(listeners.size).toBe(0);
	} finally {
		if (previous) Object.defineProperty(window, 'matchMedia', previous);
		else Reflect.deleteProperty(window, 'matchMedia');
	}
});

test('retains a visible focus ring for trigger and calendar controls', () => {
	const css = readFileSync(join(process.cwd(), 'src/shared/ui/Calendar/EventCalendar.css'), 'utf8');
	expect(css).toMatch(/\.yh-calendar-trigger > button:focus-visible/);
	expect(css).toMatch(/\.yh-calendar-block \.react-calendar button:focus-visible/);
	expect(css).toMatch(/outline:\s*2px solid var\(--border-focus-purple\)/);
});
