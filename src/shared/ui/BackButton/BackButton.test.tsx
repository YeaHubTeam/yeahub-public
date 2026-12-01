import { fireEvent, render, screen } from '@testing-library/react';

import { BackButton } from './BackButton';

const back = jest.fn();
jest.mock('next/navigation', () => ({ useRouter: () => ({ back }) }));
jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('@/shared/config', () => ({
	Translation: { RETURN: 'return' },
	i18Namespace: { translation: 'translation' },
}));

test('keeps the text default and offers an accessible round button', () => {
	const { rerender } = render(<BackButton />);
	expect(screen.getByText('return')).toBeInTheDocument();
	rerender(<BackButton appearance="round" />);
	fireEvent.click(screen.getByRole('button', { name: 'return' }));
	expect(back).toHaveBeenCalledTimes(1);
});
