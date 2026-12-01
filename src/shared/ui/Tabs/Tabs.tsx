'use client';

import { KeyboardEvent, useRef } from 'react';

import classNames from 'classnames';

import { Flex } from '@/shared/ui/Flex';
import { Text } from '@/shared/ui/Text';

import styles from './Tabs.module.css';
import { tabsTestIds } from './constants';
import type { Tab, TabColor } from './types';

export interface TabsProps<T> {
	tabs: Tab<T>[];
	activeTab: Tab<T> | undefined;
	setActiveTab: (tab: Tab<T>) => void;
	color?: TabColor;
	disableHashUpdate?: boolean;
}

export const Tabs = <T,>({
	tabs,
	activeTab,
	setActiveTab,
	color = 'default',
	disableHashUpdate = false,
}: TabsProps<T>) => {
	const buttons = useRef<Array<HTMLButtonElement | null>>([]);
	const select = (tab: Tab<T>) => {
		setActiveTab(tab);
		if (!disableHashUpdate) {
			const url = new URL(window.location.href);
			url.hash = String(tab.id);
			window.history.replaceState(window.history.state, '', url);
			window.dispatchEvent(new HashChangeEvent('hashchange'));
		}
	};
	const onKeyDown = (event: KeyboardEvent, index: number) => {
		if (!tabs.length) return;
		const next =
			event.key === 'ArrowRight'
				? (index + 1) % tabs.length
				: event.key === 'ArrowLeft'
					? (index + tabs.length - 1) % tabs.length
					: event.key === 'Home'
						? 0
						: event.key === 'End'
							? tabs.length - 1
							: null;
		if (next === null) return;
		event.preventDefault();
		select(tabs[next]);
		buttons.current[next]?.focus();
	};
	return (
		<Flex
			direction="column"
			gap="28"
			className={styles['tab-container']}
			data-testid={tabsTestIds.tabs}
		>
			<Flex
				componentType="ul"
				gap="10"
				className={classNames(styles['tab-list'], styles[color])}
				role="tablist"
				data-testid={tabsTestIds.list}
			>
				{tabs.map((tab, index) => (
					<li key={String(tab.id)} role="presentation">
						<button
							ref={(element) => {
								buttons.current[index] = element;
							}}
							type="button"
							className={classNames(styles['tab-item'], styles[color], {
								[styles.active]: activeTab?.id === tab.id,
							})}
							role="tab"
							aria-selected={activeTab?.id === tab.id}
							tabIndex={
								activeTab?.id === tab.id ||
								(!tabs.some((item) => item.id === activeTab?.id) && index === 0)
									? 0
									: -1
							}
							onClick={() => select(tab)}
							onKeyDown={(event) => onKeyDown(event, index)}
							data-testid={tabsTestIds.item(String(tab.id))}
						>
							<Text variant="body4" color={activeTab?.id === tab.id ? 'purple-700' : 'black-500'}>
								{tab.label} {(tab.count ?? 0) > 0 && `(${tab.count})`}
							</Text>
						</button>
					</li>
				))}
			</Flex>
		</Flex>
	);
};
