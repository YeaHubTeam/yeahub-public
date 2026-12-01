import { ReactNode } from 'react';

import classNames from 'classnames';

import { Icon } from '@/shared/ui/Icon';
import { Text } from '@/shared/ui/Text';

import styles from './Accordion.module.css';

export interface AccordionProps {
	title: string;
	children: ReactNode;
	className?: string;
	prefix?: ReactNode;
	titleVariant?: 'body3-accent' | 'body5-accent';
	responsiveTitle?: boolean;
}

export const Accordion = ({
	title,
	children,
	className,
	titleVariant = 'body5-accent',
	prefix,
	responsiveTitle = false,
}: AccordionProps) => {
	const titleClass = classNames(styles.title, {
		[styles['with-prefix']]: !!prefix,
		[styles['responsive-title']]: responsiveTitle,
	});
	return (
		<details className={classNames(styles.accordion, className)}>
			<summary
				className={classNames(styles.heading, { [styles['heading-with-prefix']]: !!prefix })}
			>
				{prefix ? (
					<div className={styles['left-content']}>
						<div className={styles['prefix-wrapper']}>{prefix}</div>
						<Text variant={titleVariant} className={titleClass}>
							{title}
						</Text>
					</div>
				) : (
					<Text variant={titleVariant} className={titleClass}>
						{title}
					</Text>
				)}
				<Icon icon="arrowShortDown" size={24} color="purple-700" className={styles.icon} />
			</summary>

			<div className={styles['content-wrapper']}>
				<div className={styles.content}>{children}</div>
			</div>
		</details>
	);
};
