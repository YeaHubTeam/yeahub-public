import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { DeleteMultiplyEntitiesButton } from './DeleteMultiplyEntitiesButton';

jest.mock('@/shared/config', () => ({ i18Namespace: { translation: 'translation' } }));

jest.mock('next-intl', () => ({
	useTranslations: () => (key: string, values?: { count: number }) =>
		values ? `${key}:${values.count}` : key,
}));

test('disables empty selection and cancels without deletion', () => {
	const onDelete = jest.fn().mockResolvedValue(undefined);
	const { rerender } = render(
		<DeleteMultiplyEntitiesButton selectedCount={0} onDelete={onDelete} />,
	);
	expect(screen.getByRole('button', { name: /remove.selected/ })).toBeDisabled();
	rerender(<DeleteMultiplyEntitiesButton selectedCount={2} onDelete={onDelete} />);
	fireEvent.click(screen.getByRole('button', { name: /remove.selected/ }));
	expect(screen.getByText('modal.delete.confirmation:2')).toBeInTheDocument();
	fireEvent.click(screen.getByRole('button', { name: 'modal.actions.cancel' }));
	expect(onDelete).not.toHaveBeenCalled();
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('locks pending confirmation and closes only after success', async () => {
	let resolve!: () => void;
	const onDelete = jest.fn(
		() =>
			new Promise<void>((done) => {
				resolve = done;
			}),
	);
	render(<DeleteMultiplyEntitiesButton selectedCount={1} onDelete={onDelete} />);
	fireEvent.click(screen.getByRole('button', { name: /remove.selected/ }));
	const ok = screen.getByRole('button', { name: 'modal.actions.ok' });
	fireEvent.click(ok);
	fireEvent.click(ok);
	expect(onDelete).toHaveBeenCalledTimes(1);
	expect(ok).toBeDisabled();
	expect(screen.getByRole('button', { name: 'modal.actions.cancel' })).toBeDisabled();
	resolve();
	await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});

test('keeps dialog open after rejection and permits retry', async () => {
	const onDelete = jest
		.fn()
		.mockRejectedValueOnce(new Error('failed'))
		.mockResolvedValueOnce(undefined);
	render(<DeleteMultiplyEntitiesButton selectedCount={1} onDelete={onDelete} />);
	fireEvent.click(screen.getByRole('button', { name: /remove.selected/ }));
	fireEvent.click(screen.getByRole('button', { name: 'modal.actions.ok' }));
	await waitFor(() =>
		expect(screen.getByRole('button', { name: 'modal.actions.ok' })).toBeEnabled(),
	);
	expect(screen.getByRole('dialog')).toBeInTheDocument();
	fireEvent.click(screen.getByRole('button', { name: 'modal.actions.ok' }));
	await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
	expect(onDelete).toHaveBeenCalledTimes(2);
});
