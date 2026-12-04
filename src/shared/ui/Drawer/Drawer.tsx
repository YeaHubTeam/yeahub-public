'use client';

import { useEffect, useRef, useState } from 'react';

import classNames from 'classnames';
import { createPortal } from 'react-dom';

import CloseIcon from '@/shared/assets/icons/closeCircle.svg';
import {
	hasOverlay,
	isTopOverlay,
	lockScroll,
	registerOverlay,
} from '@/shared/libs/dom/overlay/scrollLock';

import styles from './Drawer.module.css';

export const drawerTestIds = {
	container: 'drawer-container',
	closeBtnBackdrop: 'close-backdrop',
	drawer: 'drawer',
	drawerHeader: 'drawer-header',
};

export interface DrawerProps {
	isOpen: boolean;
	position?: 'right' | 'left' | 'bottom';
	width?: number;
	rootName?: 'mainLayout' | 'body';
	onClose: () => void;
	children: React.ReactNode;
	className?: string;
	hasCloseButton?: boolean;
}

const getFocusable = (dialog: HTMLElement) =>
	Array.from(
		dialog.querySelectorAll<HTMLElement>(
			'a[href], button, input, select, textarea, [tabindex], [contenteditable="true"]',
		),
	)
		.filter((element) => {
			if (element.tabIndex < 0 || element.matches(':disabled, input[type="hidden"]')) return false;
			for (let node: HTMLElement | null = element; node; node = node.parentElement) {
				if (
					node.hidden ||
					node.hasAttribute('inert') ||
					node.getAttribute('aria-hidden') === 'true'
				)
					return false;
				const style = getComputedStyle(node);
				if (
					style.display === 'none' ||
					style.visibility === 'hidden' ||
					style.visibility === 'collapse'
				)
					return false;
			}
			return true;
		})
		.sort(
			(a, b) => (a.tabIndex > 0 ? a.tabIndex : Infinity) - (b.tabIndex > 0 ? b.tabIndex : Infinity),
		);

export const Drawer = ({
	isOpen,
	children,
	position = 'right',
	width,
	rootName = 'body',
	onClose,
	className,
	hasCloseButton = false,
}: DrawerProps) => {
	const [portal, setPortal] = useState<HTMLElement | null>(null);
	const drawerRef = useRef<HTMLDivElement>(null);
	const closeRef = useRef(onClose);
	useEffect(() => {
		closeRef.current = onClose;
	}, [onClose]);
	useEffect(() => {
		const root =
			rootName === 'mainLayout'
				? document.querySelector<HTMLElement>('main')
				: (document.getElementById('drawer-root') ?? document.body);
		if (!root) return;
		const node = document.createElement('div');
		root.appendChild(node);
		setPortal(node);
		return () => {
			node.remove();
		};
	}, [rootName]);
	useEffect(() => {
		const dialog = drawerRef.current;
		if (!isOpen || !portal || !dialog) return;
		const scrollRoot =
			rootName === 'mainLayout' ? document.querySelector<HTMLElement>('main') : document.body;
		if (!scrollRoot) return;
		if (rootName === 'body' && portal.parentElement?.id === 'drawer-root') {
			scrollRoot.appendChild(portal.parentElement);
			portal.parentElement.appendChild(portal);
		} else {
			scrollRoot.appendChild(portal);
		}
		const releaseScroll = lockScroll(scrollRoot);
		const opener = document.activeElement;
		const unregisterOverlay = registerOverlay(dialog);
		const isTop = () => isTopOverlay(dialog);
		const focusInside = () => (getFocusable(dialog)[0] ?? dialog).focus();
		const onFocus = (event: FocusEvent) => {
			if (isTop() && !dialog.contains(event.target as Node)) focusInside();
		};
		const onKey = (event: KeyboardEvent) => {
			if (!isTop()) return;
			if (event.key === 'Escape') {
				event.preventDefault();
				event.stopPropagation();
				closeRef.current();
				return;
			}
			if (event.key !== 'Tab') return;
			const elements = getFocusable(dialog),
				first = elements[0],
				last = elements[elements.length - 1];
			if (!first) {
				event.preventDefault();
				dialog.focus();
				return;
			}
			const active = document.activeElement;
			if (!dialog.contains(active) || !elements.includes(active as HTMLElement)) {
				event.preventDefault();
				(event.shiftKey ? last : first).focus();
			} else if (event.shiftKey && active === first) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && active === last) {
				event.preventDefault();
				first.focus();
			}
		};
		document.addEventListener('focusin', onFocus);
		document.addEventListener('keydown', onKey, true);
		focusInside();
		return () => {
			document.removeEventListener('focusin', onFocus);
			document.removeEventListener('keydown', onKey, true);
			const wasTop = isTop();
			unregisterOverlay();
			releaseScroll();
			if (
				wasTop &&
				opener instanceof HTMLElement &&
				opener.isConnected &&
				!opener.matches(':disabled') &&
				(!hasOverlay() || opener.closest('[role="dialog"][aria-modal="true"]'))
			)
				opener.focus();
		};
	}, [isOpen, portal, rootName]);
	if (!portal) return null;
	return createPortal(
		<div
			aria-hidden={!isOpen}
			data-testid={drawerTestIds.container}
			className={classNames(styles['drawer-container'], { [styles.open]: isOpen })}
		>
			<div
				ref={drawerRef}
				data-testid={drawerTestIds.drawer}
				className={classNames(styles.drawer, styles[position], className, {
					[styles.absolute]: rootName === 'mainLayout',
				})}
				role="dialog"
				aria-modal={isOpen ? true : undefined}
				aria-label="Боковая панель"
				tabIndex={-1}
				style={position !== 'bottom' && width !== undefined ? { width } : undefined}
			>
				{hasCloseButton && (
					<div data-testid={drawerTestIds.drawerHeader} className={styles['drawer-header']}>
						<button
							type="button"
							className={styles['close-button']}
							onClick={onClose}
							aria-label="Закрыть панель"
						>
							<CloseIcon className={styles['close-icon']} aria-hidden="true" />
						</button>
					</div>
				)}
				{children}
			</div>
			<button
				type="button"
				data-testid={drawerTestIds.closeBtnBackdrop}
				className={styles.backdrop}
				onClick={onClose}
				aria-label="Закрыть панель"
				tabIndex={-1}
			/>
		</div>,
		portal,
	);
};
