import { fireEvent, render, screen } from '@testing-library/react';

import { DeleteButton } from './DeleteButton';

jest.mock('@/shared/config', () => ({ i18Namespace: { translation: 'translation' } }));

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('@/shared/ui/Tooltip', () => ({
	Tooltip: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
jest.mock('@/shared/ui/BlockerDialogModal', () => ({
	BlockerDialog: ({ onOk, onCancel }: { onOk: () => void; onCancel: () => void }) => (
		<>
			<button onClick={onOk}>confirm</button>
			<button onClick={onCancel}>cancel</button>
		</>
	),
}));

test('requires confirmation and respects cancel and disabled', () => {
	const remove = jest.fn();
	const { rerender } = render(<DeleteButton onDelete={remove} disabled />);
	fireEvent.click(screen.getByRole('button', { name: 'delete' }));
	expect(screen.queryByText('confirm')).not.toBeInTheDocument();
	rerender(<DeleteButton onDelete={remove} />);
	fireEvent.click(screen.getByRole('button', { name: 'delete' }));
	fireEvent.click(screen.getByText('cancel'));
	expect(remove).not.toHaveBeenCalled();
	fireEvent.click(screen.getByRole('button', { name: 'delete' }));
	fireEvent.click(screen.getByText('confirm'));
	expect(remove).toHaveBeenCalledTimes(1);
});

test('closes after confirmation and blocks deletion if disabled after opening', () => {
	const remove = jest.fn();
	const { rerender } = render(<DeleteButton onDelete={remove} />);
	fireEvent.click(screen.getByRole('button', { name: 'delete' }));
	rerender(<DeleteButton onDelete={remove} disabled />);
	fireEvent.click(screen.getByText('confirm'));
	expect(remove).not.toHaveBeenCalled();
	rerender(<DeleteButton onDelete={remove} />);
	fireEvent.click(screen.getByText('confirm'));
	expect(remove).toHaveBeenCalledTimes(1);
	expect(screen.queryByText('confirm')).not.toBeInTheDocument();
});
