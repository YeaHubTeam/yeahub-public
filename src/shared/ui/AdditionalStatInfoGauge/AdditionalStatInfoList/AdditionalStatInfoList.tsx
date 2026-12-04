import { Link } from '@/shared/config/navigation';
import { Flex } from '@/shared/ui/Flex';

import { AdditionalStatInfoItem } from '../AdditionalStatInfoItem/AdditionalStatInfoItem';
import { StatInfoItem } from '../types';
import styles from './AdditionalStatInfoList.module.css';

interface PassedQuestionStatInfoProps {
	statsInfo: StatInfoItem[];
}

export const AdditionalStatInfoList = ({ statsInfo }: PassedQuestionStatInfoProps) => {
	return (
		<Flex gap="12" className={styles.info}>
			{statsInfo.map(({ title, value, route }, index) =>
				route ? (
					<Link href={route} key={index}>
						<AdditionalStatInfoItem title={title} value={value} />
					</Link>
				) : (
					<AdditionalStatInfoItem title={title} value={value} key={index} />
				),
			)}
		</Flex>
	);
};
