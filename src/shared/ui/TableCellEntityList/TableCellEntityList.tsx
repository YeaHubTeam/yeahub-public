'use client';

import { Fragment, useState } from 'react';

import Link from 'next/link';

import classNames from 'classnames';
import { useTranslations } from 'next-intl';

import { route } from '@/shared/libs/query';
import { Flex } from '@/shared/ui/Flex';
import { Icon } from '@/shared/ui/Icon';
import { Text } from '@/shared/ui/Text';

import styles from './TableCellEntityList.module.css';

export interface TableCellEntityListProps<T> {
	showCount: number;
	items: T[];
	url?: string;
}
export const TableCellEntityList = <T extends { id: string | number; title: string }>({
	showCount,
	items,
	url,
}: TableCellEntityListProps<T>) => {
	const [open, setOpen] = useState(false);
	const t = useTranslations('translation');
	const shown = open ? items : items.slice(0, showCount);
	return (
		<Flex direction="column" gap="8" align="start">
			<div>
				{url
					? shown.map((item, index) => (
							<Fragment key={item.id}>
								<Link href={route(url, item.id)} className={styles.link}>
									<Text variant="body3-accent">{item.title}</Text>
								</Link>
								{index < shown.length - 1 && <span>, </span>}
							</Fragment>
						))
					: shown.map((item) => item.title).join(', ')}
			</div>
			{items.length > showCount && (
				<button
					type="button"
					onClick={() => setOpen(!open)}
					aria-expanded={open}
					className={styles.button}
				>
					<Text variant="body1" color="black-200" className={styles.link}>
						{t(open ? 'collapse' : 'expand')}
					</Text>
					<Icon
						icon="arrowShortDown"
						size={14}
						className={classNames(styles.icon, { [styles.opened]: open })}
						aria-hidden
					/>
				</button>
			)}
		</Flex>
	);
};
