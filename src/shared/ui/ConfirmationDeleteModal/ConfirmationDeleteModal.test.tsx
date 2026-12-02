import { fireEvent, render, screen } from '@testing-library/react';

import { ConfirmationDeleteModal } from './ConfiramationDeleteModal';

jest.mock('@/shared/ui/Modal', () => ({
	Modal: ({
		isOpen,
		children,
		buttonPrimaryDisabled,
		buttonPrimaryClick,
		buttonOutlineClick,
	}: {
		isOpen: boolean;
		children: React.ReactNode;
		buttonPrimaryDisabled: boolean;
		buttonPrimaryClick: () => void;
		buttonOutlineClick: () => void;
	}) =>
		isOpen ? (
			<div>
				{children}
				<button disabled={buttonPrimaryDisabled} onClick={buttonPrimaryClick}>
					Confirm
				</button>
				<button onClick={buttonOutlineClick}>Cancel</button>
			</div>
		) : null,
}));
const props = {
	confirmationName: 'exact',
	onDelete: jest.fn(),
	onClose: jest.fn(),
	modalTitle: 'Title',
	confirmButtonText: 'Confirm',
	discardButtonText: 'Cancel',
	deleteDescriptionModal: 'Description',
	deleteLabel: 'Name',
	deletePlaceholder: 'Name',
};
test('requires exact input and clears it after cancellation and confirmation', () => {
	const { rerender } = render(<ConfirmationDeleteModal {...props} isOpen />);
	const input = screen.getByRole('textbox', { name: 'Name' });
	expect(screen.getByRole('button', { name: 'Confirm' })).toBeDisabled();
	fireEvent.change(input, { target: { value: 'Exact' } });
	expect(screen.getByRole('button', { name: 'Confirm' })).toBeDisabled();
	fireEvent.change(input, { target: { value: 'exact' } });
	fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
	expect(props.onDelete).not.toHaveBeenCalled();
	rerender(<ConfirmationDeleteModal {...props} isOpen={false} />);
	rerender(<ConfirmationDeleteModal {...props} isOpen />);
	expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('');
	fireEvent.change(screen.getByRole('textbox', { name: 'Name' }), { target: { value: 'exact' } });
	fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
	expect(props.onDelete).toHaveBeenCalledTimes(1);
});
