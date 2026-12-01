import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { DeleteButton } from './DeleteButton';

jest.mock('@/shared/config', () => ({ i18Namespace: { translation: 'translation' } }));

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
test('disabled action exposes the explanation to keyboard focus without enabling deletion', async () => {
	const remove = jest.fn();
	render(<DeleteButton disabled onDelete={remove} />);
	const trigger = screen.getByRole('group', { name: 'delete' });
	expect(trigger).toHaveAttribute('tabindex', '0');
	fireEvent.focus(trigger);
	await waitFor(() =>
		expect(screen.getByRole('tooltip')).toHaveTextContent('tooltip.collections.disabled.info'),
	);
	expect(trigger).toHaveAttribute('aria-describedby', screen.getByRole('tooltip').id);
	expect(screen.getByRole('button', { name: 'delete' })).toBeDisabled();
	expect(remove).not.toHaveBeenCalled();
});
