'use client';

import { useEffect, useState } from 'react';

import type { Tab } from './types';

export const useTabs = <T>(tabs: Tab<T>[]) => {
	const [activeTab, setActiveTab] = useState<Tab<T> | undefined>(() => tabs[0]);
	useEffect(() => {
		const sync = () => {
			let hash = window.location.hash.slice(1);
			try {
				hash = decodeURIComponent(hash);
			} catch {
				// Treat malformed encodings as an unknown hash.
			}
			setActiveTab((current) => {
				const target =
					tabs.find((tab) => String(tab.id) === hash) ??
					tabs.find((tab) => tab.id === current?.id) ??
					tabs[0];
				return target?.id === current?.id ? current : target;
			});
		};
		sync();
		window.addEventListener('hashchange', sync);
		window.addEventListener('popstate', sync);
		return () => {
			window.removeEventListener('hashchange', sync);
			window.removeEventListener('popstate', sync);
		};
	}, [tabs]);
	return { activeTab: tabs.find((tab) => tab.id === activeTab?.id), setActiveTab };
};
