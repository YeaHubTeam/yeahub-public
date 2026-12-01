import { fireEvent, render, screen } from '@testing-library/react';

import { Tabs } from './Tabs';

const tabs = [
	{ id: 'one', label: 'One', Component: () => <div /> },
	{ id: 'two', label: 'Two', Component: () => <div /> },
];
test('keyboard selection preserves path and query while replacing hash', () => {
	window.history.replaceState({}, '', '/path?q=1#one');
	const setActiveTab = jest.fn();
	render(<Tabs tabs={tabs} activeTab={tabs[0]} setActiveTab={setActiveTab} />);
	fireEvent.keyDown(screen.getByRole('tab', { name: 'One' }), { key: 'ArrowRight' });
	expect(setActiveTab).toHaveBeenCalledWith(tabs[1]);
	expect(window.location.pathname + window.location.search + window.location.hash).toBe(
		'/path?q=1#two',
	);
	expect(screen.getByRole('tab', { name: 'Two' })).toHaveFocus();
});

test('disableHashUpdate leaves the URL unchanged', () => {
	window.history.replaceState({}, '', '/path?q=1#one');
	const select = jest.fn();
	render(<Tabs tabs={tabs} activeTab={tabs[0]} setActiveTab={select} disableHashUpdate />);
	fireEvent.click(screen.getByRole('tab', { name: 'Two' }));
	expect(select).toHaveBeenCalledWith(tabs[1]);
	expect(window.location.hash).toBe('#one');
});
