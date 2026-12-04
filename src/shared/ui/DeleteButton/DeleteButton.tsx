'use client';

import { useRef } from 'react';

import { useTranslations } from 'next-intl';

import { i18Namespace } from '@/shared/config';
import { useModal } from '@/shared/libs';
import { BlockerDialog } from '@/shared/ui/BlockerDialogModal';
import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
import { Tooltip } from '@/shared/ui/Tooltip';

export interface DeleteButtonProps {
	onDelete: () => void;
	isDetailPage?: boolean;
	disabled?: boolean;
	tooltipTitle?: string;
	buttonText?: string;
	modalMessage?: string;
	showTooltip?: boolean;
}

export const DeleteButton = ({
	onDelete,
	isDetailPage = false,
	disabled = false,
	tooltipTitle = 'tooltip.collections.disabled.info',
	buttonText = 'delete',
	modalMessage = 'modal.delete.title',
	showTooltip = true,
}: DeleteButtonProps) => {
	const t = useTranslations(i18Namespace.translation);
	const { isOpen, onOpen, onClose } = useModal();

	const confirmed = useRef(false);
	const handleOpen = () => {
		confirmed.current = false;
		onOpen();
	};
	const handleConfirm = () => {
		if (disabled || confirmed.current) return;
		confirmed.current = true;
		onClose();
		onDelete();
	};

	const shouldShowTooltip = disabled && showTooltip;
	const button = (
		<Button
			type="button"
			disabled={disabled}
			aria-label={t(buttonText)}
			style={{
				width: isDetailPage ? 'auto' : '100%',
				padding: isDetailPage ? '0 32px' : '6px 10px',
				justifyContent: isDetailPage ? 'center' : 'flex-start',
			}}
			variant={isDetailPage ? 'destructive' : 'tertiary-link'}
			onClick={handleOpen}
			preffix={isDetailPage ? undefined : <Icon icon="trash" size={24} />}
		>
			{t(buttonText)}
		</Button>
	);

	return (
		<>
			<Tooltip
				title={t(tooltipTitle)}
				placement={isDetailPage ? 'bottom-start' : 'left'}
				color="red"
				offsetTooltip={10}
				shouldShowTooltip={shouldShowTooltip}
			>
				{shouldShowTooltip ? (
					<span tabIndex={0} role="group" aria-label={t(buttonText)}>
						{button}
					</span>
				) : (
					button
				)}
			</Tooltip>

			{isOpen && (
				<BlockerDialog
					isOpen={isOpen}
					onClose={onClose}
					onOk={handleConfirm}
					onCancel={onClose}
					message={t(modalMessage)}
				/>
			)}
		</>
	);
};
