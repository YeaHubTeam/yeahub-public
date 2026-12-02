import { renderHook, waitFor } from '@testing-library/react';

import { useTabs } from './hooks';

const one = { id: 'one', label: 'One', Component: () => <div /> };
const two = { id: 'two', label: 'Two', Component: () => <div /> };

test('handles an unknown hash, an empty list and list changes', async () => {
	window.history.replaceState({}, '', '/path#unknown');
	const { result, rerender } = renderHook(({ tabs }) => useTabs(tabs), {
		initialProps: { tabs: [one, two] },
	});
	await waitFor(() => expect(result.current.activeTab?.id).toBe('one'));
	rerender({ tabs: [] });
	await waitFor(() => expect(result.current.activeTab).toBeUndefined());
	rerender({ tabs: [two] });
	await waitFor(() => expect(result.current.activeTab?.id).toBe('two'));
});
