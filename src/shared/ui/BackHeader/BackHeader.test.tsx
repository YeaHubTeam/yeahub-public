import { render, screen } from '@testing-library/react';

import { BackHeader } from './BackHeader';
import { BackHeaderSkeleton } from './BackHeader.skeleton';

jest.mock('next/navigation', () => ({ useRouter: () => ({ back: jest.fn() }) }));
jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('@/shared/config', () => ({
	Translation: { RETURN: 'return' },
	i18Namespace: { translation: 'translation' },
}));

test('renders the round back action and supplied actions', () => {
	render(
		<BackHeader>
			<span>Action</span>
		</BackHeader>,
	);
	expect(screen.getByTestId('BackButton')).toHaveAttribute('type', 'button');
	expect(screen.getByText('Action')).toBeInTheDocument();
});
test('renders its skeleton actions', () => {
	render(
		<BackHeaderSkeleton>
			<span>Loading action</span>
		</BackHeaderSkeleton>,
	);
	expect(screen.getByText('Loading action')).toBeInTheDocument();
});
