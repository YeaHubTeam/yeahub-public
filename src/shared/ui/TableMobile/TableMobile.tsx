import type { Key, ReactNode } from 'react';

import styles from './TableMobile.module.css';

export interface TableMobileProps<T> {
	items: T[];
	renderTableMobileHead: (item: T) => ReactNode;
	renderTableMobileBody: (item: T, index?: number) => ReactNode;
	getRowKey?: (item: T, index: number) => Key;
}

export const TableMobile = <T,>({
	items,
	renderTableMobileHead,
	renderTableMobileBody,
	getRowKey,
}: TableMobileProps<T>) => (
	<>
		{items.map((item, index) => (
			<div key={getRowKey ? getRowKey(item, index) : index} className={styles.wrapper}>
				<table className={styles.table}>
					<thead>{renderTableMobileHead(item)}</thead>
					<tbody>{renderTableMobileBody(item, index)}</tbody>
				</table>
			</div>
		))}
	</>
);
