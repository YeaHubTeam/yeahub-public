'use client';

import { BlockerDialog } from '@/shared/ui/BlockerDialogModal';

export interface UnsavedChangesDialogProps {
	isOpen: boolean;
	onConfirm: () => void;
	onCancel: () => void;
}

export const UnsavedChangesDialog = ({
	isOpen,
	onConfirm,
	onCancel,
}: UnsavedChangesDialogProps) => (
	<BlockerDialog isOpen={isOpen} onClose={onCancel} onCancel={onCancel} onOk={onConfirm} />
);
