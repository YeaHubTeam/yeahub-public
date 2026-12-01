import { fireEvent, render, screen } from '@testing-library/react';

import { Stub } from './Stub';

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('next/navigation', () => ({
	usePathname: () => '/questions',
	useRouter: () => ({ back: jest.fn(), replace: jest.fn() }),
}));
jest.mock('next/image', () => {
	const MockImage = () => <span />;
	return MockImage;
});
jest.mock('@/shared/libs', () => ({ useScreenSize: () => ({ isMobile: false }) }));

test.each(['access-denied-verify', 'access-denied-subscription'] as const)(
	'supports %s as a consumer-controlled action',
	(type) => {
		const action = jest.fn();
		const { rerender } = render(<Stub type={type} />);
		const button = screen.getByRole('button');
		expect(button).toBeDisabled();
		rerender(<Stub type={type} onClick={action} />);
		fireEvent.click(screen.getByRole('button'));
		expect(action).toHaveBeenCalledTimes(1);
	},
);

test.each(['access-denied-verify', 'access-denied-subscription'] as const)(
	'shows custom content and disables %s without callback',
	(type) => {
		render(
			<Stub
				type={type}
				title="Custom title"
				subtitle="Custom subtitle"
				buttonText="Custom action"
			/>,
		);
		expect(screen.getByTestId('title')).toHaveTextContent('Custom title');
		expect(screen.getByTestId('subtitle')).toHaveTextContent('Custom subtitle');
		expect(screen.getByTestId('button')).toBeDisabled();
	},
);
test('hides text container if title and subtitle are empty', () => {
	render(<Stub type="access-denied" title="" subtitle="" />);
	expect(screen.queryByTestId('container')).not.toBeInTheDocument();
});

test('keeps the existing empty default and exposes the detailed platform variant', () => {
	const { rerender } = render(<Stub type="empty" />);
	expect(screen.queryByTestId('title')).not.toBeInTheDocument();
	rerender(<Stub type="empty" appearance="detailed" />);
	expect(screen.getByTestId('title')).toHaveTextContent('stub.empty.title');
	expect(screen.getByTestId('subtitle')).toHaveTextContent('stub.empty.subtitle');
});
