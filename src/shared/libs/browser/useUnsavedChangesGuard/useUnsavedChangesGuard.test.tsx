import { StrictMode } from 'react';

import { act, renderHook } from '@testing-library/react';

import { useUnsavedChangesGuard } from './useUnsavedChangesGuard';

test('clean navigation runs immediately; dirty navigation retains first action and confirms once', () => {
	const first = jest.fn(),
		second = jest.fn();
	const { result, rerender } = renderHook(
		({ dirty }) => useUnsavedChangesGuard({ isDirty: dirty }),
		{ initialProps: { dirty: false } },
	);
	act(() => result.current.requestNavigation(first));
	expect(first).toHaveBeenCalledTimes(1);
	rerender({ dirty: true });
	act(() => {
		result.current.requestNavigation(first);
		result.current.requestNavigation(second);
	});
	expect(result.current.dialogProps.isOpen).toBe(true);
	act(() => {
		result.current.dialogProps.onConfirm();
		result.current.dialogProps.onConfirm();
	});
	expect(first).toHaveBeenCalledTimes(2);
	expect(second).not.toHaveBeenCalled();
	expect(result.current.dialogProps.isOpen).toBe(false);
});

test('cancellation and returning to baseline discard pending navigation', () => {
	const action = jest.fn();
	const { result, rerender } = renderHook(
		({ dirty }) => useUnsavedChangesGuard({ isDirty: dirty }),
		{ initialProps: { dirty: true } },
	);
	act(() => result.current.requestNavigation(action));
	act(() => result.current.dialogProps.onCancel());
	expect(action).not.toHaveBeenCalled();
	expect(result.current.shouldBlockNavigation()).toBe(true);
	act(() => result.current.requestNavigation(action));
	rerender({ dirty: false });
	expect(result.current.dialogProps.isOpen).toBe(false);
	act(() => result.current.dialogProps.onConfirm());
	expect(action).not.toHaveBeenCalled();
	expect(result.current.shouldBlockNavigation()).toBe(false);
});

test('saving blocks actions, cancels existing pending navigation, and never queues it', () => {
	const action = jest.fn();
	const { result, rerender } = renderHook(
		({ saving }) => useUnsavedChangesGuard({ isDirty: true, isSaving: saving }),
		{ initialProps: { saving: false } },
	);
	act(() => result.current.requestNavigation(action));
	rerender({ saving: true });
	expect(result.current.dialogProps.isOpen).toBe(false);
	act(() => {
		result.current.dialogProps.onConfirm();
		result.current.requestNavigation(action);
	});
	expect(action).not.toHaveBeenCalled();
	rerender({ saving: false });
	expect(action).not.toHaveBeenCalled();
	act(() => result.current.requestNavigation(action));
	expect(result.current.dialogProps.isOpen).toBe(true);
});

test('confirmed save can navigate before render updates; newer edits stay guarded', () => {
	const action = jest.fn();
	const { result, rerender } = renderHook(
		({ dirty, saving }) => useUnsavedChangesGuard({ isDirty: dirty, isSaving: saving }),
		{ initialProps: { dirty: true, saving: true } },
	);
	act(() => expect(result.current.navigateAfterSave(action, true)).toBe(false));
	expect(action).not.toHaveBeenCalled();
	rerender({ dirty: true, saving: false });
	act(() => result.current.requestNavigation(action));
	expect(result.current.dialogProps.isOpen).toBe(true);
	act(() => expect(result.current.navigateAfterSave(action, false)).toBe(true));
	expect(action).toHaveBeenCalledTimes(1);
	expect(result.current.dialogProps.isOpen).toBe(false);
	act(() => result.current.requestNavigation(action));
	expect(result.current.dialogProps.isOpen).toBe(true);
});

test('beforeunload follows dirty, survives saving, and cleans up in StrictMode', () => {
	const add = jest.spyOn(window, 'addEventListener');
	const remove = jest.spyOn(window, 'removeEventListener');
	const { rerender, unmount } = renderHook(
		({ dirty, saving }) => useUnsavedChangesGuard({ isDirty: dirty, isSaving: saving }),
		{ initialProps: { dirty: true, saving: false }, wrapper: StrictMode },
	);
	const event = new Event('beforeunload', { cancelable: true });
	window.dispatchEvent(event);
	expect(event.defaultPrevented).toBe(true);
	rerender({ dirty: true, saving: true });
	expect(window.dispatchEvent(new Event('beforeunload', { cancelable: true }))).toBe(false);
	rerender({ dirty: false, saving: false });
	expect(window.dispatchEvent(new Event('beforeunload', { cancelable: true }))).toBe(true);
	unmount();
	expect(add.mock.calls.filter(([name]) => name === 'beforeunload')).toHaveLength(
		remove.mock.calls.filter(([name]) => name === 'beforeunload').length,
	);
	add.mockRestore();
	remove.mockRestore();
});

test('unmount clears a pending action', () => {
	const action = jest.fn();
	const { result, unmount } = renderHook(() => useUnsavedChangesGuard({ isDirty: true }));
	act(() => result.current.requestNavigation(action));
	const confirm = result.current.dialogProps.onConfirm;
	unmount();
	act(() => confirm());
	expect(action).not.toHaveBeenCalled();
});

test('Link onNavigate cancels synchronously only when needed and replays one action with options', () => {
	const router = { replace: jest.fn() };
	const { result, rerender } = renderHook(
		({ dirty }) => useUnsavedChangesGuard({ isDirty: dirty }),
		{ initialProps: { dirty: false } },
	);
	const run = () => {
		const event = { preventDefault: jest.fn() };
		if (result.current.shouldBlockNavigation()) {
			event.preventDefault();
			result.current.requestNavigation(() =>
				router.replace('/courses?tab=1#intro', { scroll: false }),
			);
		}
		return event;
	};
	expect(run().preventDefault).not.toHaveBeenCalled();
	rerender({ dirty: true });
	let event: ReturnType<typeof run>;
	act(() => {
		event = run();
	});
	expect(event!.preventDefault).toHaveBeenCalledTimes(1);
	expect(router.replace).not.toHaveBeenCalled();
	act(() => result.current.dialogProps.onConfirm());
	expect(router.replace).toHaveBeenCalledTimes(1);
	expect(router.replace).toHaveBeenCalledWith('/courses?tab=1#intro', { scroll: false });
});

test('failed save and aggregation of editors keep navigation guarded until both are clean', () => {
	const action = jest.fn();
	const { result, rerender } = renderHook(
		({ first, second, saving }) =>
			useUnsavedChangesGuard({ isDirty: first || second, isSaving: saving }),
		{ initialProps: { first: true, second: false, saving: true } },
	);
	act(() => result.current.requestNavigation(action));
	expect(action).not.toHaveBeenCalled();
	rerender({ first: true, second: true, saving: false });
	act(() => result.current.requestNavigation(action));
	expect(result.current.dialogProps.isOpen).toBe(true);
	act(() => result.current.dialogProps.onCancel());
	rerender({ first: false, second: true, saving: false });
	expect(result.current.shouldBlockNavigation()).toBe(true);
	rerender({ first: false, second: false, saving: false });
	act(() => result.current.requestNavigation(action));
	expect(action).toHaveBeenCalledTimes(1);
});
