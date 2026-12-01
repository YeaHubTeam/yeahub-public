import type { ReactElement } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import hotToast from 'react-hot-toast';

import { toast } from './Toast';
import { ToastProvider } from './ToastProvider';

const mockDismiss = jest.fn();

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('react-hot-toast', () => ({
	__esModule: true,
	default: { custom: jest.fn(), dismiss: (...args: unknown[]) => mockDismiss(...args) },
	Toaster: (props: { position: string; gutter: number }) => (
		<div data-testid="provider" data-position={props.position} data-gutter={props.gutter} />
	),
}));
jest.mock('@/shared/ui/Icon', () => ({
	Icon: ({ icon }: { icon: string }) => <span data-testid="icon">{icon}</span>,
}));

describe('Toast', () => {
	test.each(['success', 'warning', 'error'] as const)(
		'renders %s and preserves options',
		(variant) => {
			toast[variant]('message', { duration: 123, id: 'one' });
			expect(hotToast.custom).toHaveBeenLastCalledWith(expect.any(Function), {
				duration: 123,
				id: 'one',
			});
			const renderToast = (hotToast.custom as jest.Mock).mock.lastCall[0] as (
				value: object,
			) => ReactElement;
			render(
				renderToast({
					id: 'one',
					visible: true,
					ariaProps: { role: 'alert', 'aria-live': 'assertive' },
				}),
			);
			expect(screen.getByRole('alert')).toHaveAttribute('aria-live', 'assertive');
			expect(screen.getByText('message')).toBeInTheDocument();
			expect(screen.getByText(`toast.title.${variant}`)).toBeInTheDocument();
			fireEvent.click(screen.getByRole('button', { name: 'toast.close' }));
			expect(mockDismiss).toHaveBeenLastCalledWith('one');
		},
	);
	test('sets default duration', () => {
		toast.success(null);
		expect(hotToast.custom).toHaveBeenLastCalledWith(expect.any(Function), { duration: 3000 });
	});
	test('configures the provider', () => {
		render(<ToastProvider />);
		expect(screen.getByTestId('provider')).toHaveAttribute('data-position', 'bottom-right');
		expect(screen.getByTestId('provider')).toHaveAttribute('data-gutter', '20');
	});
});
