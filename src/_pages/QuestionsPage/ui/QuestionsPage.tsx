import { Question } from '@/entities/question';
import { Skill } from '@/entities/skill';
import { Specialization } from '@/entities/specialization';
import QuestionsFilters from '@/pages/QuestionsPage/ui/QuestionsFilters/QuestionsFilters';
import { Accordion } from '@/shared/ui/Accordion';
import { Card } from '@/shared/ui/Card';
import { Flex } from '@/shared/ui/Flex';

import styles from './QuestionsPage.module.css';

type QuestionsPageProps = {
	questions: Question[];
	specializations: Specialization[];
	skills: Skill[];
};

export const QuestionsPage = ({ questions, specializations, skills }: QuestionsPageProps) => {
	return (
		<Flex gap={'20'} justify={'center'}>
			<Card title={'Вопросы React, JavaScript'} className={styles.main}>
				{questions.map((question) => (
					<Accordion key={question.id} title={question.title}>
						{question.description}
					</Accordion>
				))}
			</Card>
			<Card className={styles.filters}>
				<QuestionsFilters specializations={specializations} skills={skills} />
			</Card>
		</Flex>
	);
};

export default QuestionsPage;
