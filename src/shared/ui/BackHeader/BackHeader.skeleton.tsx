import { BackButtonSkeleton } from '../BackButton';
import { Flex } from '../Flex';
import { BackHeaderProps } from './BackHeader';
import styles from './BackHeader.module.css';

export const BackHeaderSkeleton = ({ children, className }: BackHeaderProps) => (
	<Flex
		justify="between"
		align="center"
		className={[styles.backheader, className].filter(Boolean).join(' ')}
	>
		<BackButtonSkeleton />
		<Flex gap="16">{children}</Flex>
	</Flex>
);
