'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export type NavigationAction = () => void;
export type UseUnsavedChangesGuardOptions = { isDirty: boolean; isSaving?: boolean };
export type UnsavedChangesGuard = {
	requestNavigation: (action: NavigationAction) => void;
	shouldBlockNavigation: () => boolean;
	/**
	 * Call only after confirmed completion of the save, with no other save in flight.
	 * Compare current values against the confirmed saved values synchronously: true
	 * prevents navigation when newer edits remain. This is a one-shot action, not
	 * a persistent bypass of dirty checks or the browser beforeunload warning.
	 */
	navigateAfterSave: (action: NavigationAction, hasUnsavedChanges: boolean) => boolean;
	dialogProps: { isOpen: boolean; onConfirm: () => void; onCancel: () => void };
};

/**
 * Guards only explicitly connected actions. Browser Back/Forward is not intercepted.
 * Link onNavigate covers internal client navigation; external links and document
 * unload rely on the browser's beforeunload behavior, which is not guaranteed.
 */
export const useUnsavedChangesGuard = ({
	isDirty,
	isSaving = false,
}: UseUnsavedChangesGuardOptions): UnsavedChangesGuard => {
	const state = useRef({ isDirty, isSaving });
	useLayoutEffect(() => {
		state.current = { isDirty, isSaving };
	}, [isDirty, isSaving]);
	const pending = useRef<NavigationAction | null>(null);
	const alive = useRef(false);
	const [isOpen, setOpen] = useState(false);

	useEffect(() => {
		alive.current = true;
		return () => {
			alive.current = false;
			pending.current = null;
		};
	}, []);
	useEffect(() => {
		if (!isDirty) return;
		const warn = (event: BeforeUnloadEvent) => {
			event.preventDefault();
			event.returnValue = '';
		};
		window.addEventListener('beforeunload', warn);
		return () => window.removeEventListener('beforeunload', warn);
	}, [isDirty]);
	useEffect(() => {
		if ((!isDirty || isSaving) && pending.current) {
			pending.current = null;
			setOpen(false);
		}
	}, [isDirty, isSaving]);

	const shouldBlockNavigation = useCallback(
		() => state.current.isSaving || state.current.isDirty || pending.current !== null,
		[],
	);
	const requestNavigation = useCallback((action: NavigationAction) => {
		if (!alive.current || state.current.isSaving || pending.current) return;
		if (!state.current.isDirty) {
			action();
			return;
		}
		pending.current = action;
		setOpen(true);
	}, []);
	const onCancel = useCallback(() => {
		pending.current = null;
		setOpen(false);
	}, []);
	const onConfirm = useCallback(() => {
		if (!alive.current || state.current.isSaving || !state.current.isDirty) {
			pending.current = null;
			setOpen(false);
			return;
		}
		const action = pending.current;
		pending.current = null;
		setOpen(false);
		action?.();
	}, []);
	const navigateAfterSave = useCallback((action: NavigationAction, hasUnsavedChanges: boolean) => {
		if (!alive.current || hasUnsavedChanges) return false;
		pending.current = null;
		setOpen(false);
		action();
		return true;
	}, []);
	return {
		requestNavigation,
		shouldBlockNavigation,
		navigateAfterSave,
		dialogProps: { isOpen, onConfirm, onCancel },
	};
};
