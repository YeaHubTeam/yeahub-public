import { ReactNode } from 'react';

import classNames from 'classnames';

import { BackButton } from '../BackButton';
import { Flex } from '../Flex';
import styles from './BackHeader.module.css';

export interface BackHeaderProps {
	children?: ReactNode;
	className?: string;
}

export const BackHeader = ({ children, className }: BackHeaderProps) => (
	<Flex justify="between" align="center" className={classNames(styles.backheader, className)}>
		<BackButton appearance="round" />
		<Flex gap="16">{children}</Flex>
	</Flex>
);
