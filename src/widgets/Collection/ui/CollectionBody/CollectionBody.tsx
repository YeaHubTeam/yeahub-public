import { useTranslations } from 'next-intl';

import { Collection, CollectionWarningInfo } from '@/entities/collection';
import { Question } from '@/entities/question';
import { Questions, i18Namespace } from '@/shared/config';
import { ROUTES } from '@/shared/config';
import { Card } from '@/shared/ui/Card';
import { SimpleStub } from '@/shared/ui/SimpleStub';
import { Text } from '@/shared/ui/Text';

import styles from './CollectionBody.module.css';

interface CollectionBodyProps extends Pick<Collection, 'isFree'> {
	questions: Question[];
	questionsCount: number;
	specialization: string;
	locale: string;
}

export const CollectionBody = ({ isFree }: CollectionBodyProps) => {
	const t = useTranslations(i18Namespace.questions);

	const link = ROUTES.settings.page + '#select-tariff';

	if (!isFree)
		return (
			<Card
				className={styles.wrapper}
				titleComponent={
					<Text variant="head2" className={styles['title-preview']}>
						{t(Questions.PREVIEW_TITLE)}
					</Text>
				}
				actionRoute={link}
				actionTitle={t(Questions.COMMUNITY_JOIN)}
				withOutsideShadow
			>
				<SimpleStub variant="no-access" text={t(Questions.PREVIEW_LOCKED_COLLECTION)} />
			</Card>
		);

	return (
		<Card
			className={styles.wrapper}
			titleComponent={
				<Text variant="head2" className={styles['title-preview']}>
					{t(Questions.PREVIEW_TITLE)}
				</Text>
			}
			headerAction={<CollectionWarningInfo />}
			withOutsideShadow
		>
			1
		</Card>
	);
};
