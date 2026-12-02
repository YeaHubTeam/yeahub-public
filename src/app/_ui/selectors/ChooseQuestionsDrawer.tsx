'use client';

import { readQuestionsForSelect } from '@/app/_bff/selectors/actions';
import { ChooseQuestionsDrawer as ChooseQuestionsDrawerView } from '@/entities/question';
import type { ChooseQuestionsDrawerProps } from '@/entities/question';
import { getSpecializations } from '@/entities/specialization';

const readSpecializations = async () =>
	(await getSpecializations({ limit: 100 })).data.map(({ id, title }) => ({ id, title }));
export const ChooseQuestionsDrawer = (
	props: Omit<ChooseQuestionsDrawerProps, 'read' | 'readSpecializations'>,
) => (
	<ChooseQuestionsDrawerView
		{...props}
		read={readQuestionsForSelect}
		readSpecializations={readSpecializations}
	/>
);
