import { Checkbox } from '@/shared/ui/Checkbox';
import { type TableAction, TableActions } from '@/shared/ui/TableActions';

import { TableCell } from './TableCell';
import type { TableColumn, TableRowId } from './types';

interface TableBodyProps<T> {
	data: T[];
	columns: TableColumn<T>[];
	getRowId: (row: T) => TableRowId;
	rowClassName?: string;
	cellClassName?: string;
	selectionEnabled?: boolean;
	selectedIds?: Set<TableRowId>;
	selectionCellClassName?: string;
	isRowDisabled?: (row: T) => boolean;
	onToggleRow?: (row: T) => void;
	hasRowActions?: boolean;
	actionsCellClassName?: string;
	actions?: (row: T) => TableAction[];
	selectRowLabel: (row: T) => string;
	moreLabel: string;
}

export const TableBody = <T,>({
	data,
	columns,
	getRowId,
	rowClassName,
	cellClassName,
	selectionEnabled,
	selectedIds,
	selectionCellClassName,
	isRowDisabled,
	onToggleRow,
	hasRowActions,
	actionsCellClassName,
	actions,
	selectRowLabel,
	moreLabel,
}: TableBodyProps<T>) => {
	return (
		<tbody>
			{data.map((row, rowIndex) => {
				const rowId = getRowId(row);
				const disabled = isRowDisabled?.(row) ?? false;

				return (
					<tr key={rowId} className={rowClassName}>
						{selectionEnabled && (
							<td className={selectionCellClassName} onClick={(event) => event.stopPropagation()}>
								<Checkbox
									aria-label={selectRowLabel(row)}
									checked={selectedIds?.has(rowId)}
									onChange={() => onToggleRow?.(row)}
									disabled={disabled}
								/>
							</td>
						)}
						{columns.map((column) => (
							<TableCell
								key={column.id}
								column={column}
								row={row}
								rowIndex={rowIndex}
								className={cellClassName}
							/>
						))}
						{hasRowActions && (
							<td className={actionsCellClassName} onClick={(event) => event.stopPropagation()}>
								<TableActions
									actions={(actions?.(row) ?? []).map((action) =>
										disabled && (action.kind === 'edit' || action.kind === 'delete')
											? { ...action, disabled: true }
											: action,
									)}
									copyText={rowId}
									moreLabel={moreLabel}
								/>
							</td>
						)}
					</tr>
				);
			})}
		</tbody>
	);
};
