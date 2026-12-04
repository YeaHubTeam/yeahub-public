export type ChooseQuestion = { id: number; title: string };
export type ChooseQuestionsInput = {
	title: string;
	page: number;
	limit: 10;
	specializationId?: number;
};
export type ChooseQuestionsResult =
	| { status: 'success'; data: ChooseQuestion[]; page: number; limit: 10; total: number }
	| { status: 'unauthenticated' | 'refresh-required' | 'forbidden' | 'error' };
export type ReadChooseQuestions = (input: ChooseQuestionsInput) => Promise<ChooseQuestionsResult>;
