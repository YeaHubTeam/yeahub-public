'use client';

import classNames from 'classnames';
import { useTranslations } from 'next-intl';

import { i18Namespace } from '@/shared/config';
import { Modal } from '@/shared/ui/Modal';

import styles from './BlockerDialogModal.module.css';

interface BlockerDialogModalProps {
	isOpen: boolean;
	onClose: () => void;
	asChild?: boolean;
	children?: React.ReactNode;
	onOk?: () => void;
	onCancel?: () => void;
	containerClassName?: string;
	message?: string;
}

export const BlockerDialog = ({
	isOpen,
	onClose,
	asChild = false,
	children,
	onCancel,
	onOk,
	containerClassName = '',
	message,
}: BlockerDialogModalProps) => {
	const t = useTranslations(i18Namespace.translation);

	const handleOk = () => onOk && onOk();
	const handleCancel = () => onCancel && onCancel();

	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			title={t('modal.block.title')}
			buttonPrimaryText={t('modal.actions.ok')}
			buttonOutlineText={t('modal.actions.cancel')}
			buttonPrimaryClick={handleOk}
			buttonOutlineClick={handleCancel}
		>
			<div className={classNames(styles.content, containerClassName)}>
				{asChild && children ? (
					children
				) : (
					<div>
						{message ? (t.has(message) ? t(message) : message) : t('modal.block.description')}
					</div>
				)}
			</div>
		</Modal>
	);
};
