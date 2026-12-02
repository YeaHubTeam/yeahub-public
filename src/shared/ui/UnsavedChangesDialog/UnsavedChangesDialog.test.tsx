import { useRef, useState } from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';

import { useUnsavedChangesGuard } from '@/shared/libs/browser/useUnsavedChangesGuard';

import { UnsavedChangesDialog } from './UnsavedChangesDialog';

jest.mock('@/shared/config', () => ({ i18Namespace: { translation: 'translation' } }));
jest.mock('next-intl', () => ({
	useTranslations: () => Object.assign((key: string) => key, { has: () => false }),
}));

const Form = ({ action }: { action: () => void }) => {
	const [draft, setDraft] = useState('initial');
	const guard = useUnsavedChangesGuard({ isDirty: draft !== 'initial' });
	return (
		<>
			<input aria-label="draft" value={draft} onChange={(event) => setDraft(event.target.value)} />
			<button onClick={() => guard.requestNavigation(action)}>leave</button>
			<UnsavedChangesDialog {...guard.dialogProps} />
		</>
	);
};

test('Escape and cancel close the real dialog and preserve the draft', () => {
	const action = jest.fn();
	render(<Form action={action} />);
	fireEvent.change(screen.getByRole('textbox', { name: 'draft' }), { target: { value: 'edited' } });
	fireEvent.click(screen.getByRole('button', { name: 'leave' }));
	expect(screen.getByRole('dialog')).toBeInTheDocument();
	fireEvent.keyDown(document, { key: 'Escape' });
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	expect(screen.getByRole('textbox', { name: 'draft' })).toHaveValue('edited');
	fireEvent.click(screen.getByRole('button', { name: 'leave' }));
	fireEvent.click(screen.getByRole('button', { name: 'modal.actions.cancel' }));
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	expect(screen.getByRole('textbox', { name: 'draft' })).toHaveValue('edited');
	fireEvent.click(screen.getByRole('button', { name: 'leave' }));
	fireEvent.click(screen.getByRole('button', { name: 'Закрыть модальное окно' }));
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	expect(screen.getByRole('textbox', { name: 'draft' })).toHaveValue('edited');
	expect(action).not.toHaveBeenCalled();
});

type DeferredSave = (value: string) => Promise<void>;
const SavingForm = ({ save, navigate }: { save: DeferredSave; navigate: () => void }) => {
	const [draft, setDraft] = useState('initial');
	const [baseline, setBaseline] = useState('initial');
	const [saving, setSaving] = useState(false);
	const latest = useRef(draft);
	const guard = useUnsavedChangesGuard({ isDirty: draft !== baseline, isSaving: saving });
	const submit = async () => {
		const sent = latest.current;
		setSaving(true);
		try {
			await save(sent);
			setBaseline(sent);
			guard.navigateAfterSave(navigate, latest.current !== sent);
		} finally {
			setSaving(false);
		}
	};
	return (
		<>
			<input
				aria-label="draft"
				value={draft}
				onChange={(event) => {
					latest.current = event.target.value;
					setDraft(event.target.value);
				}}
			/>
			<button
				disabled={saving}
				onClick={() => {
					void submit();
				}}
			>
				save
			</button>
			<button onClick={() => guard.requestNavigation(navigate)}>leave</button>
			<output aria-label="baseline">{baseline}</output>
			<UnsavedChangesDialog {...guard.dialogProps} />
		</>
	);
};

test('new changes during a successful save remain dirty and cancel preserves the newer draft', async () => {
	let resolve!: () => void;
	const save = jest.fn(
		() =>
			new Promise<void>((done) => {
				resolve = done;
			}),
	);
	const navigate = jest.fn();
	render(<SavingForm save={save} navigate={navigate} />);
	const input = screen.getByRole('textbox', { name: 'draft' });
	fireEvent.change(input, { target: { value: 'sent' } });
	fireEvent.click(screen.getByRole('button', { name: 'save' }));
	expect(save).toHaveBeenCalledWith('sent');
	fireEvent.change(input, { target: { value: 'new draft' } });
	await act(async () => {
		resolve();
		await Promise.resolve();
	});
	expect(screen.getByLabelText('baseline')).toHaveTextContent('sent');
	expect(input).toHaveValue('new draft');
	expect(navigate).not.toHaveBeenCalled();
	fireEvent.click(screen.getByRole('button', { name: 'leave' }));
	expect(screen.getByRole('dialog')).toBeInTheDocument();
	fireEvent.click(screen.getByRole('button', { name: 'modal.actions.cancel' }));
	expect(input).toHaveValue('new draft');
	expect(navigate).not.toHaveBeenCalled();
});

test('successful save without newer changes navigates once', async () => {
	let resolve!: () => void;
	const save = jest.fn(
		() =>
			new Promise<void>((done) => {
				resolve = done;
			}),
	);
	const navigate = jest.fn();
	render(<SavingForm save={save} navigate={navigate} />);
	fireEvent.change(screen.getByRole('textbox', { name: 'draft' }), { target: { value: 'sent' } });
	fireEvent.click(screen.getByRole('button', { name: 'save' }));
	await act(async () => {
		resolve();
		await Promise.resolve();
	});
	expect(screen.getByLabelText('baseline')).toHaveTextContent('sent');
	expect(navigate).toHaveBeenCalledTimes(1);
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
