import Link from 'next/link';

import { Text } from '@/shared/ui/Text';

export interface TableCellLinkProps {
	to: string;
	text: string;
}
export const TableCellLink = ({ to, text }: TableCellLinkProps) => (
	<Link href={to}>
		<Text variant="body3-accent" color="purple-700">
			{text}
		</Text>
	</Link>
);
