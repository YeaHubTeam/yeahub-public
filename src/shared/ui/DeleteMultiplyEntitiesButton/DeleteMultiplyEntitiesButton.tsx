'use client';

import { useRef, useState } from 'react';

import { useTranslations } from 'next-intl';

import { i18Namespace } from '@/shared/config';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

export interface DeleteMultiplyEntitiesButtonProps {
	selectedCount: number;
	onDelete: () => Promise<void>;
}

export const DeleteMultiplyEntitiesButton = ({
	selectedCount,
	onDelete,
}: DeleteMultiplyEntitiesButtonProps) => {
	const t = useTranslations(i18Namespace.translation);
	const [isOpen, setIsOpen] = useState(false);
	const [isPending, setIsPending] = useState(false);
	const pendingRef = useRef(false);
	const close = () => {
		if (!pendingRef.current) setIsOpen(false);
	};
	const confirm = async () => {
		if (pendingRef.current || selectedCount <= 0) return;
		pendingRef.current = true;
		setIsPending(true);
		try {
			await onDelete();
			setIsOpen(false);
		} catch {
			// The consumer owns error reporting and can retry from the open dialog.
		} finally {
			pendingRef.current = false;
			setIsPending(false);
		}
	};

	return (
		<>
			<Button
				type="button"
				variant="destructive-outline"
				size="large"
				disabled={selectedCount <= 0 || isPending}
				onClick={() => setIsOpen(true)}
			>
				{t('remove.selected')} ({selectedCount})
			</Button>
			<Modal
				isOpen={isOpen}
				onClose={close}
				title={t('modal.block.title')}
				buttonPrimaryText={t('modal.actions.ok')}
				buttonOutlineText={t('modal.actions.cancel')}
				buttonPrimaryClick={() => {
					void confirm();
				}}
				buttonOutlineClick={close}
				buttonPrimaryDisabled={isPending || selectedCount <= 0}
				buttonOutlineDisabled={isPending}
				withCloseIcon={!isPending}
			>
				<div aria-busy={isPending}>{t('modal.delete.confirmation', { count: selectedCount })}</div>
			</Modal>
		</>
	);
};
