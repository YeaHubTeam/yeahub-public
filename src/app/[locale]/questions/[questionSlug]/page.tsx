import { getQuestionsList } from '@/entities/question';
import { getSkills } from '@/entities/skill';
import { getSpecializationBySlug, getSpecializations } from '@/entities/specialization';
import { QuestionsPage } from '@/pages/QuestionsPage';

export const dynamic = 'auto';

export interface QuestionsSearchParams {
	title?: string;
	skills?: string;
	complexity?: string;
	rate?: string;
}

interface PageProps {
	params: Promise<{
		locale: string;
		questionSlug: string;
	}>;
	searchParams: Promise<QuestionsSearchParams>;
}

const QuestionsSlugPage = async ({ params, searchParams }: PageProps) => {
	const { questionSlug } = await params;
	const filters = await searchParams;
	const { id } = await getSpecializationBySlug(questionSlug);

	const { data: questions } = await getQuestionsList({
		specializationId: id,
		title: filters.title,
		skills: filters.skills,
		complexity: filters.complexity,
		rate: filters.rate,
	});

	const { data: specializations } = await getSpecializations({});
	const { data: skills } = await getSkills({});

	return (
		<div>
			<QuestionsPage questions={questions} specializations={specializations} skills={skills} />
		</div>
	);
};
export default QuestionsSlugPage;
