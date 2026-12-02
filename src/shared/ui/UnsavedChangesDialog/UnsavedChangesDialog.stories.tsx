import { useEffect, useRef, useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import { Link } from '@/shared/config';
import { useUnsavedChangesGuard } from '@/shared/libs/browser/useUnsavedChangesGuard';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';

import { UnsavedChangesDialog } from './UnsavedChangesDialog';

type DemoProps = {
	initiallyDirty?: boolean;
	failSave?: boolean;
	multiple?: boolean;
};
const Demo = ({ initiallyDirty = false, failSave = false, multiple = false }: DemoProps) => {
	const [value, setValue] = useState(initiallyDirty ? 'Черновик' : '');
	const [second, setSecond] = useState('');
	const [baseline, setBaseline] = useState('');
	const [saving, setSaving] = useState(false);
	const [message, setMessage] = useState('');
	const latest = useRef(value);
	const secondLatest = useRef(second);
	const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
	useEffect(
		() => () => {
			if (timer.current !== null) clearTimeout(timer.current);
		},
		[],
	);
	const dirty = value !== baseline || (multiple && second !== '');
	const guard = useUnsavedChangesGuard({ isDirty: dirty, isSaving: saving });
	const navigate = (label: string) => () => setMessage(`Демонстрация перехода: ${label}`);
	const save = () => {
		if (timer.current !== null) return;
		const sent = value;
		setSaving(true);
		setMessage('Сохранение…');
		timer.current = setTimeout(() => {
			timer.current = null;
			setSaving(false);
			if (failSave) {
				setMessage('Ошибка сохранения');
				return;
			}
			setBaseline(sent);
			const newDraft = latest.current !== sent || (multiple && secondLatest.current !== '');
			if (!guard.navigateAfterSave(navigate('после сохранения'), newDraft))
				setMessage('Остались несохранённые изменения');
		}, 3000);
	};
	return (
		<div>
			<label htmlFor="guard-demo">Название</label>
			<Input
				id="guard-demo"
				value={value}
				onChange={(e) => {
					latest.current = e.target.value;
					setValue(e.target.value);
				}}
			/>
			{multiple && (
				<>
					<label htmlFor="guard-demo-second">Второй редактор</label>
					<Input
						id="guard-demo-second"
						value={second}
						onChange={(e) => {
							secondLatest.current = e.target.value;
							setSecond(e.target.value);
						}}
					/>
				</>
			)}
			<div>
				<Button type="button" onClick={() => guard.requestNavigation(navigate('push /courses'))}>
					Push
				</Button>
				<Button type="button" onClick={() => guard.requestNavigation(navigate('replace /courses'))}>
					Replace
				</Button>
				<Button type="button" onClick={() => guard.requestNavigation(navigate('back'))}>
					Back
				</Button>
				<Button type="button" disabled={saving} onClick={save}>
					Сохранить
				</Button>
			</div>
			<Link
				href="/courses"
				prefetch={false}
				replace
				scroll={false}
				onNavigate={(event) => {
					// The demo never leaves Storybook; real callers leave clean links untouched.
					event.preventDefault();
					if (guard.shouldBlockNavigation())
						guard.requestNavigation(navigate('Link replace /courses, scroll=false'));
					else navigate('Link replace /courses, scroll=false')();
				}}
			>
				Внутренняя ссылка
			</Link>
			<p role="status">{message}</p>
			<UnsavedChangesDialog {...guard.dialogProps} />
		</div>
	);
};
const meta = { title: 'UI/Forms/UnsavedChangesGuard', component: Demo } satisfies Meta<typeof Demo>;
export default meta;
type Story = StoryObj<typeof meta>;
export const CleanForm: Story = {};
export const DirtyForm: Story = { args: { initiallyDirty: true } };
export const CancelNavigation: Story = { args: { initiallyDirty: true } };
export const ConfirmNavigation: Story = { args: { initiallyDirty: true } };
export const SaveSuccess: Story = { args: { initiallyDirty: true } };
export const SaveFailure: Story = { args: { initiallyDirty: true, failSave: true } };
export const Saving: Story = {
	args: { initiallyDirty: true },
	parameters: {
		docs: {
			description: {
				story:
					'Нажмите «Сохранить», затем попробуйте перейти или изменить поле в течение трёх секунд.',
			},
		},
	},
};
export const MultipleDirtyEditors: Story = { args: { multiple: true } };
export const RepeatedNavigation: Story = { args: { initiallyDirty: true } };
export const InternalLinkNavigation: Story = { args: { initiallyDirty: true } };
