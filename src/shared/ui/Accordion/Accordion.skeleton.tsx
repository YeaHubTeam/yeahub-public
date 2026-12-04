import classNames from 'classnames';

import { IconSkeleton } from '@/shared/ui/Icon';
import { TextSkeleton } from '@/shared/ui/Text';

import { AccordionProps } from './Accordion';
import styles from './Accordion.module.css';

export const AccordionSkeleton = ({ className }: Partial<AccordionProps>) => {
	return (
		<div className={classNames(styles.accordion, className)} aria-hidden="true">
			<div className={styles.heading}>
				<TextSkeleton
					width="70%"
					variant="body5-accent"
					className={classNames(styles.title, styles.skeleton)}
				/>
				<IconSkeleton size={24} className={styles.icon} />
			</div>
		</div>
	);
};
