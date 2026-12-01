import { ReactNode } from 'react';

import { BreadcrumbItem } from '../BreadcrumbItem';
import { Icon } from '../Icon';
import styles from './Breadcrumbs.module.css';

export interface Breadcrumb {
	label: ReactNode;
	href: string;
}
export interface BreadcrumbsProps {
	items: Breadcrumb[];
	ariaLabel: string;
}
export const Breadcrumbs = ({ items, ariaLabel }: BreadcrumbsProps) => {
	if (items.length <= 1) return null;
	return (
		<nav aria-label={ariaLabel}>
			<ul className={styles.list}>
				{items.map((item, index) => (
					<li className={styles.item} key={`${item.href}-${index}`}>
						<Icon
							className={styles.icon}
							icon="altArrowRight"
							color={index === items.length - 1 ? 'purple-700' : 'black-700'}
							size={20}
						/>
						<BreadcrumbItem to={item.href} isCurrent={index === items.length - 1}>
							{item.label}
						</BreadcrumbItem>
					</li>
				))}
			</ul>
		</nav>
	);
};
