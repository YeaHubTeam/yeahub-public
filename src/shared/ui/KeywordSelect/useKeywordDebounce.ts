'use client';

import { useCallback, useEffect, useRef } from 'react';

type Timer = ReturnType<typeof setTimeout>;

export function useKeywordDebounce<T extends unknown[]>(
	callback: (...args: T) => void,
	delay: number,
) {
	const debounceTimerRef = useRef<Timer | null>(null);
	const callbackRef = useRef(callback);

	useEffect(() => {
		callbackRef.current = callback;
	}, [callback]);

	const cancel = useCallback(() => {
		if (debounceTimerRef.current !== null) {
			clearTimeout(debounceTimerRef.current);
			debounceTimerRef.current = null;
		}
	}, []);

	useEffect(() => cancel, [cancel]);

	const run = useCallback(
		(...args: T) => {
			cancel();
			debounceTimerRef.current = setTimeout(() => {
				debounceTimerRef.current = null;
				callbackRef.current(...args);
			}, delay);
		},
		[cancel, delay],
	);

	return { run, cancel };
}
