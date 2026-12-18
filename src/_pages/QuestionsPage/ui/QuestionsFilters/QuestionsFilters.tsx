'use client';

import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation';

import { useTranslations } from 'next-intl';

import { QUESTIONS_COMPLEXITY } from '@/entities/question';
import type { Skill } from '@/entities/skill';
import type { Specialization } from '@/entities/specialization';
import { Questions, i18Namespace } from '@/shared/config';
import { Chip } from '@/shared/ui/Chip';
import { CollapsibleChipGrid } from '@/shared/ui/CollapsibleChipGrid';
import { Flex } from '@/shared/ui/Flex';
import { SearchInput } from '@/shared/ui/SearchInput';
import { Text } from '@/shared/ui/Text';

interface QuestionsFiltersProps {
	specializations: Specialization[];
	skills: Skill[];
}

const RATES = [1, 2, 3, 4, 5];

export const QuestionsFilters = ({ specializations, skills }: QuestionsFiltersProps) => {
	const t = useTranslations(i18Namespace.questions);

	const router = useRouter();
	const pathname = usePathname();
	const searchParams = useSearchParams();
	const { questionSlug } = useParams<{ questionSlug: string }>();

	const updateFilter = (key: string, value: string) => {
		const params = new URLSearchParams(searchParams.toString());

		if (value) {
			params.set(key, value);
		} else {
			params.delete(key);
		}

		router.replace(`${pathname}?${params.toString()}`);
	};

	const handleSpecializationChange = (slug: string) => {
		const newPathname = pathname.replace(/\/[^/]+$/, `/${slug}`);

		router.replace(newPathname);
	};

	return (
		<Flex direction="column" gap="24">
			<SearchInput onSearch={(value) => updateFilter('title', value)} />

			<Flex direction="column" gap="8">
				<Text variant="body3-accent">{t(Questions.SPECIALIZATIONS)}</Text>

				<CollapsibleChipGrid>
					{specializations.map((specialization) => (
						<Chip
							key={specialization.id}
							label={specialization.title}
							active={specialization.slug === questionSlug}
							onClick={() => handleSpecializationChange(specialization.slug)}
						/>
					))}
				</CollapsibleChipGrid>
			</Flex>

			<Flex direction="column" gap="8">
				<Text variant="body3-accent">{t(Questions.SKILLS)}</Text>

				<CollapsibleChipGrid>
					{skills.map((skill) => (
						<Chip
							key={skill.id}
							label={skill.title}
							onClick={() => updateFilter('skills', String(skill.id))}
						/>
					))}
				</CollapsibleChipGrid>
			</Flex>

			<Flex direction="column" gap="8">
				<Text variant="body3-accent">{t(Questions.COMPLEXITY)}</Text>

				<CollapsibleChipGrid>
					{QUESTIONS_COMPLEXITY.map((question) => (
						<Chip
							key={question.id}
							label={question.title}
							onClick={() => updateFilter('complexity', question.title)}
						/>
					))}
				</CollapsibleChipGrid>
			</Flex>

			<Flex direction="column" gap="8">
				<Text variant="body3-accent">{t(Questions.RATE)}</Text>

				<CollapsibleChipGrid>
					{RATES.map((rate) => (
						<Chip
							key={rate}
							label={String(rate)}
							onClick={() => updateFilter('rate', String(rate))}
						/>
					))}
				</CollapsibleChipGrid>
			</Flex>
		</Flex>
	);
};

export default QuestionsFilters;
