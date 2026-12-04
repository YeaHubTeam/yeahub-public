'use client';

import { ReactNode } from 'react';

import classNames from 'classnames';

import { SelectedEntity } from '@/shared/libs/app';
import { Checkbox } from '@/shared/ui/Checkbox';
import { CopyButton } from '@/shared/ui/CopyButton';

import styles from './Table.module.css';

export interface TableProps<Id extends string | number, T> {
	selectedItems?: SelectedEntity<Id>[];
	onSelectItems?: (items: SelectedEntity<Id>[]) => void;
	onRowClick?: (item: T) => void;
	/**
	 * Array of elements displayed in the table
	 */
	items: T[];
	/**
	 * Render function for displaying the table header
	 */
	renderTableHeader: () => ReactNode;
	/**
	 * Render function for displaying the table body
	 */
	renderTableBody: (item: T, index?: number) => ReactNode;
	/**
	 * Render function for displaying the table actions in the last column
	 */
	renderActions?: (item: T) => ReactNode;
	/**
	 * Render function for defining column widths in the table.
	 */
	renderTableColumnWidths?: () => ReactNode;
	/**
	 * Shows a copy button
	 */
	hasCopyButton?: boolean;
}

/**
 * Component that is used to display data in a tabular structure.
 *
 * @param items - Array of elements displayed in the table.
 * @param renderTableHeader - Render function for displaying the table header.
 * @param renderTableBody - Render function for displaying the table body.
 * @param renderActions - Render function for displaying the table actions in the last column.
 */
export const Table = <Id extends string | number, T extends SelectedEntity<Id>>({
	items,
	renderTableHeader,
	renderTableBody,
	renderActions,
	renderTableColumnWidths,
	hasCopyButton,
	selectedItems,
	onSelectItems,
	onRowClick,
}: TableProps<Id, T>) => {
	const hasActions = !!renderActions;
	const available = items.filter((item) => !item.disabled);
	const selectedIds = new Set(selectedItems?.map((item) => item.id));
	const selectedCount = available.filter((item) => selectedIds.has(item.id)).length;
	const allSelected = available.length > 0 && selectedCount === available.length;
	const isInteractive = (target: EventTarget | null) =>
		target instanceof Element &&
		!!target.closest(
			'a, button, input, select, textarea, label, [role="button"], [contenteditable="true"]',
		);
	const selectAll = () =>
		onSelectItems?.(
			allSelected ? [] : available.map(({ id, title, disabled }) => ({ id, title, disabled })),
		);
	const selectRow = (item: T) => {
		if (item.disabled || !selectedItems) return;
		onSelectItems?.(
			selectedIds.has(item.id)
				? selectedItems.filter(({ id }) => id !== item.id)
				: [...selectedItems, { id: item.id, title: item.title }],
		);
	};

	return (
		<table className={styles.table} data-testid="table">
			<colgroup>
				{selectedItems && <col className={styles.cell} />}
				{renderTableColumnWidths?.()}
				{hasActions && <col className={styles['actions-column']} />}
				{hasCopyButton && <col className={styles['actions-column']} />}
			</colgroup>
			<thead className={`${styles.head} ${styles.bg}`}>
				<tr>
					{selectedItems && (
						<th className={styles.cell} scope="col">
							<Checkbox
								aria-label="Select all rows"
								checked={allSelected}
								isIntermediate={selectedCount > 0 && !allSelected}
								disabled={!available.length}
								onChange={selectAll}
							/>
						</th>
					)}
					{renderTableHeader()}
					{hasActions && <td className={styles['actions-column']}></td>}
					{hasCopyButton && <td className={styles['actions-column']}></td>}
				</tr>
			</thead>
			<tbody>
				{items.map((item, index) => (
					<tr
						key={item.id}
						className={classNames(styles.row, { [styles.click]: !!onRowClick })}
						data-testid="table-row"
						tabIndex={onRowClick ? 0 : undefined}
						onClick={(event) => {
							if (!isInteractive(event.target)) onRowClick?.(item);
						}}
						onKeyDown={(event) => {
							if (
								onRowClick &&
								event.target === event.currentTarget &&
								(event.key === 'Enter' || event.key === ' ')
							) {
								event.preventDefault();
								onRowClick(item);
							}
						}}
					>
						{selectedItems && (
							<td className={styles.cell}>
								<Checkbox
									aria-label={`Select ${item.title ?? item.id}`}
									checked={selectedIds.has(item.id)}
									disabled={item.disabled}
									onChange={() => selectRow(item)}
								/>
							</td>
						)}
						{renderTableBody(item, index)}
						{hasActions && (
							<td className={styles['actions-column']} onClick={(event) => event.stopPropagation()}>
								{renderActions?.(item)}
							</td>
						)}
						{hasCopyButton && (
							<td className={styles['actions-column']} onClick={(event) => event.stopPropagation()}>
								<CopyButton data-testid="Table_CopyButton" text={String(item.id)} />
							</td>
						)}
					</tr>
				))}
			</tbody>
		</table>
	);
};
