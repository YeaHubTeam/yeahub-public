'use client';

import type { ComponentProps } from 'react';

import classNames from 'classnames';
import { useTranslations } from 'next-intl';
import { useFormContext } from 'react-hook-form';

import { i18Namespace } from '@/shared/config';
import { useModal } from '@/shared/libs';
import { BlockerDialog } from '@/shared/ui/BlockerDialogModal';
import { Button } from '@/shared/ui/Button';

import styles from './FormCancelButton.module.css';

type FormCancelButtonProps = Pick<ComponentProps<typeof Button>, 'className' | 'disabled' | 'size'>;

export const FormCancelButton = ({
	className,
	disabled,
	size = 'large',
}: FormCancelButtonProps) => {
	const { isOpen, onOpen, onClose } = useModal();
	const {
		reset,
		formState: { isDirty, isSubmitting },
	} = useFormContext();
	const t = useTranslations(i18Namespace.translation);

	const handleConfirmReset = () => {
		if (disabled || isSubmitting) return;
		reset();
		onClose();
	};

	return (
		<>
			{isDirty && (
				<Button
					type="button"
					className={classNames(styles.button, className)}
					disabled={disabled || isSubmitting}
					size={size}
					variant="destructive-secondary"
					onClick={onOpen}
				>
					{t('reset')}
				</Button>
			)}

			{isOpen && (
				<BlockerDialog
					isOpen={isOpen}
					onClose={onClose}
					onOk={handleConfirmReset}
					onCancel={onClose}
					message={t('modal.cancel.changes')}
				/>
			)}
		</>
	);
};
