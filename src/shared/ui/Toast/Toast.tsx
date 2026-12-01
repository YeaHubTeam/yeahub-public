'use client';

import type { JSX } from 'react';

import classNames from 'classnames';
import { useTranslations } from 'next-intl';
import hotToast, { type Toast as ToastType } from 'react-hot-toast';

import { Flex } from '@/shared/ui/Flex';
import { Icon } from '@/shared/ui/Icon';
import { Text } from '@/shared/ui/Text';

import { CloseBtn } from './CloseBtn';
import styles from './Toast.module.css';
import { TOAST_DURATION, toastColor, toastIcon, toastTestIds, toastTitle } from './constants';
import type { ToastVariant } from './types';

interface ToastProps {
	currentToast: ToastType;
	message: JSX.Element | string | null;
	variant: ToastVariant;
}
export const Toast = ({ currentToast, message, variant }: ToastProps) => {
	const t = useTranslations('translation');
	return (
		<Flex
			{...currentToast.ariaProps}
			gap="16"
			align="center"
			dataTestId={toastTestIds.toastRoot}
			className={classNames(
				styles.toaster,
				styles[variant],
				currentToast.visible ? styles['fade-in'] : styles['fade-out'],
			)}
		>
			<Icon
				icon={toastIcon[variant]}
				color={toastColor[variant]}
				dataTestId={toastTestIds.toastIcon}
			/>
			<Flex direction="column" className={styles.content}>
				<Text
					variant="body3-strong"
					color={toastColor[variant]}
					dataTestId={toastTestIds.toastText}
				>
					{t(toastTitle[variant])}
				</Text>
				{message}
			</Flex>
			<CloseBtn toastId={currentToast.id} dataTestId={toastTestIds.toastCloseBtn} />
		</Flex>
	);
};
const show = (
	variant: ToastVariant,
	message: JSX.Element | string | null,
	options?: Parameters<typeof hotToast>[1],
) =>
	hotToast.custom(
		(currentToast) => <Toast currentToast={currentToast} message={message} variant={variant} />,
		{ duration: TOAST_DURATION, ...options },
	);
export const toast = {
	error: (message: JSX.Element | string | null, options?: Parameters<typeof hotToast>[1]) =>
		show('error', message, options),
	success: (message: JSX.Element | string | null, options?: Parameters<typeof hotToast>[1]) =>
		show('success', message, options),
	warning: (message: JSX.Element | string | null, options?: Parameters<typeof hotToast>[1]) =>
		show('warning', message, options),
};
