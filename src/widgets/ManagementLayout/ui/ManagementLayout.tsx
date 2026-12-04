'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import classNames from 'classnames';

import ToggleSidebar from '@/shared/assets/icons/toggleSidebar.svg';
import { Link, usePathname } from '@/shared/config';
import { Breadcrumbs } from '@/shared/ui/Breadcrumbs';
import type { Breadcrumb } from '@/shared/ui/Breadcrumbs';
import { Drawer } from '@/shared/ui/Drawer';
import { Icon } from '@/shared/ui/Icon';
import type { IconName } from '@/shared/ui/Icon';
import { IconButton } from '@/shared/ui/IconButton';
import { Tooltip } from '@/shared/ui/Tooltip';

import styles from './ManagementLayout.module.css';

export interface ManagementNavigationItem {
	label: string;
	href: string;
	icon: IconName;
}

export interface ManagementNavigationGroup {
	label: string;
	items: ManagementNavigationItem[];
}

export interface ManagementLayoutProps {
	children: ReactNode;
	context: string;
	groups: ManagementNavigationGroup[];
	logo: ReactNode;
	account?: ReactNode;
	breadcrumbs?: Breadcrumb[];
	labels: {
		navigation: string;
		breadcrumbs: string;
		openMenu: string;
		expandSidebar: string;
		collapseSidebar: string;
		publicPlatform: string;
	};
}

export const ManagementLayout = ({
	children,
	context,
	groups,
	logo,
	account,
	breadcrumbs,
	labels,
}: ManagementLayoutProps) => {
	const pathname = usePathname();
	const [collapsed, setCollapsed] = useState(false);
	const [mobileOpen, setMobileOpen] = useState(false);
	const previousPath = useRef(pathname);
	const desktopToggle = useRef<HTMLButtonElement>(null);
	const mobileMenu = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (previousPath.current !== pathname) {
			previousPath.current = pathname;
			setMobileOpen(false);
		}
	}, [pathname]);

	useEffect(() => {
		const media = window.matchMedia('(min-width: 1024px)');
		let focusFrame = 0;
		const closeOnDesktop = () => {
			if (media.matches) {
				const wasFocused = mobileMenu.current
					?.closest('[role=dialog]')
					?.contains(document.activeElement);
				setMobileOpen(false);
				if (wasFocused) {
					focusFrame = requestAnimationFrame(() => {
						if (media.matches) desktopToggle.current?.focus();
					});
				}
			}
		};
		media.addEventListener('change', closeOnDesktop);
		closeOnDesktop();
		return () => {
			media.removeEventListener('change', closeOnDesktop);
			cancelAnimationFrame(focusFrame);
		};
	}, []);

	const navigation = (compact: boolean) => (
		<nav aria-label={labels.navigation} className={styles.navigation}>
			{groups.map((group) => (
				<section key={group.label} aria-label={group.label}>
					{!compact && <div className={styles['group-title']}>{group.label}</div>}
					<ul className={styles.list}>
						{group.items.map((item) => {
							const path = pathname || '/';
							const active =
								path === item.href || (item.href !== '/' && path.startsWith(`${item.href}/`));
							const link = (
								<Link
									href={item.href}
									className={classNames(styles.item, { [styles.active]: active })}
									aria-current={path === item.href ? 'page' : undefined}
									aria-label={compact ? item.label : undefined}
									onClick={() => setMobileOpen(false)}
								>
									<Icon icon={item.icon} aria-hidden="true" />
									{!compact && <span>{item.label}</span>}
								</Link>
							);
							return (
								<li key={item.href}>
									{compact ? (
										<Tooltip title={item.label} placement="right">
											{link}
										</Tooltip>
									) : (
										link
									)}
								</li>
							);
						})}
					</ul>
				</section>
			))}
		</nav>
	);

	return (
		<div className={styles.layout}>
			<aside className={classNames(styles.sidebar, { [styles.collapsed]: collapsed })}>
				<div className={styles['sidebar-header']}>
					<div className={styles.logo}>{logo}</div>
					<button
						type="button"
						className={classNames(styles.toggle, { [styles['toggle-collapsed']]: collapsed })}
						ref={desktopToggle}
						onClick={() => setCollapsed(!collapsed)}
						aria-label={collapsed ? labels.expandSidebar : labels.collapseSidebar}
						aria-expanded={!collapsed}
					>
						<ToggleSidebar className={styles.arrow} aria-hidden="true" />
					</button>
				</div>
				{navigation(collapsed)}
			</aside>
			<header className={styles.header}>
				<div className={styles['mobile-logo']}>{logo}</div>
				<strong>{context}</strong>
				<div className={styles['header-actions']}>
					<Link href="/">{labels.publicPlatform}</Link>
					{account}
				</div>
				<IconButton
					type="button"
					form="square"
					variant="tertiary"
					size="small"
					icon={<Icon icon="burger" size={32} aria-hidden="true" />}
					className={styles['mobile-toggle']}
					aria-label={labels.openMenu}
					aria-expanded={mobileOpen}
					onClick={() => {
						if (!window.matchMedia('(min-width: 1024px)').matches) setMobileOpen(true);
					}}
				/>
			</header>
			<main className={styles.main}>
				<div className={styles.content}>
					{breadcrumbs && <Breadcrumbs items={breadcrumbs} ariaLabel={labels.breadcrumbs} />}
					{children}
				</div>
			</main>
			<Drawer
				isOpen={mobileOpen}
				onClose={() => setMobileOpen(false)}
				position="left"
				width={280}
				hasCloseButton
			>
				<div className={styles['mobile-sidebar']} ref={mobileMenu}>
					{logo}
					{navigation(false)}
				</div>
			</Drawer>
		</div>
	);
};
