import { ButtonSkeleton } from '@/shared/ui/Button';
import { Flex } from '@/shared/ui/Flex';
import { TextSkeleton } from '@/shared/ui/Text';

import styles from './ChooseQuestionsDrawer.module.css';

export const ChooseQuestionsDrawerSkeleton = () => (
	<Flex justify="between" className={styles.row}>
		<Flex gap="120" className={styles.summary}>
			<Flex direction="column" gap="8" className={styles['skeleton-content']}>
				<TextSkeleton className={styles['skeleton-item']} variant="body4" width={170} />
				<TextSkeleton className={styles['skeleton-item']} variant="body2" width={230} />
			</Flex>
			<Flex direction="column" gap="24" className={styles['skeleton-content']}>
				<TextSkeleton className={styles['skeleton-item']} variant="body3-accent" width={220} />
			</Flex>
		</Flex>
		<ButtonSkeleton
			className={`${styles['add-button']} ${styles['skeleton-item']}`}
			width={174}
			size="medium"
		/>
	</Flex>
);
