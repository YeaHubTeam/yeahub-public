import type { Pallete } from '@/shared/libs';
import type { IconName } from '@/shared/ui/Icon';

import type { ToastVariant } from './types';

export const TOAST_DURATION = 3000;
export const toastColor: Record<ToastVariant, Pallete> = {
	error: 'red-700',
	warning: 'yellow-900',
	success: 'green-900',
};
export const toastIcon: Record<ToastVariant, IconName> = {
	error: 'closeCircle',
	warning: 'warning',
	success: 'checkCircle',
};
export const toastTitle: Record<ToastVariant, string> = {
	error: 'toast.title.error',
	warning: 'toast.title.warning',
	success: 'toast.title.success',
};
export const toastTestIds = {
	toastRoot: 'Toast_Root',
	toastIcon: 'Toast_Icon',
	toastText: 'Toast_Text',
	toastCloseBtn: 'Toast_CloseBtn',
	toastMessage: 'Toast_Message',
};
