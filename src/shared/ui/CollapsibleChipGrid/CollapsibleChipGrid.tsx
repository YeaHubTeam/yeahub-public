'use client';

import {
	CSSProperties,
	Children,
	Fragment,
	ReactNode,
	isValidElement,
	useCallback,
	useEffect,
	useId,
	useLayoutEffect,
	useRef,
	useState,
} from 'react';

import classNames from 'classnames';
import { useTranslations } from 'next-intl';

import { Translation, i18Namespace } from '@/shared/config';
import { Flex } from '@/shared/ui/Flex';

import styles from './CollapsibleChipGrid.module.css';

const COLLAPSED_MAX_HEIGHT = 112;
interface CollapsibleChipGridProps {
	children: ReactNode;
}

const flattenChildren = (children: ReactNode, prefix = ''): { key: string; node: ReactNode }[] =>
	Children.toArray(children).flatMap((child, index) => {
		const key = `${prefix}/${isValidElement(child) && child.key != null ? child.key : index}`;
		if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment)
			return flattenChildren(child.props.children, key);
		return [{ key, node: child }];
	});

export const CollapsibleChipGrid = ({ children }: CollapsibleChipGridProps) => {
	const t = useTranslations(i18Namespace.translation);
	const gridRef = useRef<HTMLDivElement>(null);
	const toggleRef = useRef<HTMLButtonElement>(null);
	const expandedRef = useRef(false);
	const managedInert = useRef(new Set<HTMLElement>());
	const gridId = useId();
	const [isExpanded, setIsExpanded] = useState(false);
	const [isCollapsible, setIsCollapsible] = useState(false);
	const [contentHeight, setContentHeight] = useState(COLLAPSED_MAX_HEIGHT);
	const items = flattenChildren(children);

	const updateLayout = useCallback((expanded = expandedRef.current) => {
		const grid = gridRef.current;
		if (!grid) return;
		const fullHeight = grid.scrollHeight;
		const collapsible = fullHeight > COLLAPSED_MAX_HEIGHT;
		if (!collapsible && document.activeElement === toggleRef.current) grid.focus();
		setContentHeight((old) => (old === fullHeight ? old : fullHeight));
		setIsCollapsible((old) => (old === collapsible ? old : collapsible));
		const boundary = grid.getBoundingClientRect().top + COLLAPSED_MAX_HEIGHT;
		const managed = managedInert.current;
		const desired = new Set<HTMLElement>();
		const visit = (element: HTMLElement) => {
			if (element.hasAttribute('inert') && !managed.has(element)) return;
			const range = document.createRange();
			range.selectNodeContents(element);
			const contentRect =
				typeof range.getBoundingClientRect === 'function'
					? range.getBoundingClientRect()
					: element.getBoundingClientRect();
			const ownRect = element.getBoundingClientRect();
			const rect = ownRect.height > 0 ? ownRect : contentRect;
			const interactive = element.matches(
				'button, a[href], input, select, textarea, [tabindex], [role="button"], [role="link"]',
			);
			const hidden =
				!expanded &&
				rect.height > 0 &&
				(rect.top >= boundary || (interactive && rect.bottom > boundary));
			range.detach();
			if (hidden) {
				desired.add(element);
				return;
			}
			if (!expanded && Math.max(contentRect.bottom, ownRect.bottom) > boundary) {
				for (const child of Array.from(element.children)) visit(child as HTMLElement);
			}
		};
		for (const wrapper of Array.from(grid.children)) visit(wrapper as HTMLElement);
		for (const node of managed) {
			if (!desired.has(node)) {
				node.removeAttribute('inert');
				managed.delete(node);
			}
		}
		for (const node of desired) {
			if (managed.has(node)) continue;
			if (node.contains(document.activeElement)) {
				if (!toggleRef.current) continue;
				toggleRef.current.focus();
			}
			node.setAttribute('inert', '');
			managed.add(node);
		}
	}, []);

	useLayoutEffect(() => {
		updateLayout(isExpanded);
	}, [children, isExpanded, isCollapsible, updateLayout]);
	useEffect(() => {
		const grid = gridRef.current;
		if (!grid) return;
		const observer =
			typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => updateLayout());
		const observeChildren = () => {
			observer?.disconnect();
			observer?.observe(grid);
			for (const wrapper of Array.from(grid.children)) {
				for (const child of Array.from(wrapper.children)) observer?.observe(child);
			}
		};
		observeChildren();
		const mutation =
			typeof MutationObserver === 'undefined'
				? null
				: new MutationObserver(() => {
						observeChildren();
						updateLayout();
					});
		mutation?.observe(grid, { childList: true, characterData: true, subtree: true });
		const onResize = () => updateLayout();
		window.addEventListener('resize', onResize);
		return () => {
			observer?.disconnect();
			mutation?.disconnect();
			window.removeEventListener('resize', onResize);
		};
	}, [children, updateLayout]);
	const onToggle = () => {
		const next = !expandedRef.current;
		expandedRef.current = next;
		updateLayout(next);
		setIsExpanded(next);
	};
	const maxHeight = isExpanded ? contentHeight : COLLAPSED_MAX_HEIGHT;
	return (
		<Flex direction="column" align="start" gap="8">
			<div
				ref={gridRef}
				tabIndex={-1}
				id={gridId}
				className={classNames(styles.grid, { [styles.collapsible]: isCollapsible })}
				style={
					{
						'--grid-max-height': isCollapsible ? `${maxHeight}px` : `${COLLAPSED_MAX_HEIGHT}px`,
					} as CSSProperties
				}
			>
				{items.map(({ key, node }) => (
					<div className={styles.item} key={key}>
						{node}
					</div>
				))}
			</div>
			{isCollapsible && (
				<button
					ref={toggleRef}
					type="button"
					className={styles.toggle}
					onClick={onToggle}
					aria-expanded={isExpanded}
					aria-controls={gridId}
				>
					{isExpanded ? t(Translation.HIDE) : t(Translation.SHOW_ALL)}
				</button>
			)}
		</Flex>
	);
};
