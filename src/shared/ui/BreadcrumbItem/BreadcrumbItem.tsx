import { ReactNode } from 'react';

import Link from 'next/link';

import styles from './BreadcrumbItem.module.css';

export interface BreadcrumbItemProps {
	children: ReactNode;
	isCurrent?: boolean;
	to?: string;
}
export const BreadcrumbItem = ({ children, isCurrent = false, to = '' }: BreadcrumbItemProps) =>
	isCurrent ? (
		<span className={styles.current} aria-current="page">
			{children}
		</span>
	) : (
		<Link className={styles.item} href={to}>
			{children}
		</Link>
	);
