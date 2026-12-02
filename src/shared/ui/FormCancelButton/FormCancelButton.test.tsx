import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { FormProvider, useForm } from 'react-hook-form';

import { FormCancelButton } from './FormCancelButton';

jest.mock('@/shared/config', () => ({ i18Namespace: { translation: 'translation' } }));

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('@/shared/ui/BlockerDialogModal', () => ({
	BlockerDialog: ({ onOk, onCancel }: { onOk: () => void; onCancel: () => void }) => (
		<>
			<button onClick={onOk}>confirm</button>
			<button onClick={onCancel}>cancel</button>
		</>
	),
}));
const Form = ({ disabled = false }: { disabled?: boolean }) => {
	const methods = useForm({ defaultValues: { field: 'original' } });
	return (
		<FormProvider {...methods}>
			<input aria-label="Field" {...methods.register('field')} />
			<FormCancelButton disabled={disabled} />
		</FormProvider>
	);
};
test('shows reset for dirty form, preserves input on cancel and resets on confirmation', () => {
	render(<Form />);
	expect(screen.queryByRole('button', { name: 'reset' })).not.toBeInTheDocument();
	const input = screen.getByRole('textbox', { name: 'Field' });
	fireEvent.change(input, { target: { value: 'changed' } });
	fireEvent.click(screen.getByRole('button', { name: 'reset' }));
	fireEvent.click(screen.getByText('cancel'));
	expect(input).toHaveValue('changed');
	fireEvent.click(screen.getByRole('button', { name: 'reset' }));
	fireEvent.click(screen.getByText('confirm'));
	expect(input).toHaveValue('original');
});

test('does not reset if disabled after confirmation opens', () => {
	const { rerender } = render(<Form />);
	const input = screen.getByRole('textbox', { name: 'Field' });
	fireEvent.change(input, { target: { value: 'changed' } });
	fireEvent.click(screen.getByRole('button', { name: 'reset' }));
	rerender(<Form disabled />);
	fireEvent.click(screen.getByText('confirm'));
	expect(input).toHaveValue('changed');
});

test('does not reset if submission starts while confirmation is open', async () => {
	const SubmittingForm = () => {
		const methods = useForm({ defaultValues: { field: 'original' } });
		return (
			<FormProvider {...methods}>
				<form
					onSubmit={(event) => {
						void methods.handleSubmit(() => new Promise<void>(() => {}))(event);
					}}
				>
					<input aria-label="Field" {...methods.register('field')} />
					<FormCancelButton />
					<button type="submit">submit</button>
				</form>
			</FormProvider>
		);
	};
	render(<SubmittingForm />);
	const input = screen.getByRole('textbox', { name: 'Field' });
	fireEvent.change(input, { target: { value: 'changed' } });
	fireEvent.click(screen.getByRole('button', { name: 'reset' }));
	fireEvent.click(screen.getByText('submit'));
	await waitFor(() => expect(screen.getByRole('button', { name: 'reset' })).toBeDisabled());
	fireEvent.click(screen.getByText('confirm'));
	expect(input).toHaveValue('changed');
});
