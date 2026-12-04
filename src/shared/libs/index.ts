export { type Pallete, type Response, type Author, type SortOrder } from './types';
export { type SelectedEntity } from './app';

export {
	COUNT_TO_GET_QUESTIONS_FOR_SSG,
	COUNT_TO_GET_COLLECTIONS_FOR_SSG,
	DEFAULT_SPECIALIZATION_NUMBER,
	MAX_LIMIT_CATEGORIES,
	MAX_CHOOSE_QUESTION_COUNT,
	COLLECTION_QUESTIONS_LIMIT,
	MAX_LIMIT_RESOURCES,
	QUESTIONS_PER_PAGE,
	DEFAULT_SPECIALIZATION_SLUG,
	RESOURCES_PER_PAGE,
} from './query';
export { route, isNavPathActive } from './query';
export { slugifyQuestionTitle } from './query/slugifyQuestionTitle';
export { useDebounce } from './fp';
export { getArrayFromTwoNumbers } from './fp';
export { useModal } from './fp';
export { capitalizeFirstLetter } from './fp';
export { useScreenSize } from './dom/useScreenSize';
export { parseNumberArray } from './fp/parseNumberArray';
export { parseStringArray } from './fp/parseStringArray';
export { AVOS_TELEGRAM_URL } from './app';
export {
	getFromLS,
	getJSONFromLS,
	removeFromLS,
	setToLS,
} from './browser/managaLocalStorage/manageLocalStorage';

export { SELECT_TARIFF_SETTINGS_TAB } from './app/customRoutes';
export { getFormatSalary } from './salary/getFormatSalary';
export { useGetCurrentDay } from './date/useGetCurrentDay';
export { getQuestionSpecializationTitle } from './seo';
export { emailRule, passwordRules } from './app';
export {
	CONSENT_PROCESSING_LINK,
	AD_CONSENT_LINK,
	OFFER_AGREEMENT_LINK,
	PRIVACY_POLICY_LINK,
} from './app';
export { useUnsavedChangesGuard } from './browser/useUnsavedChangesGuard';
export type {
	NavigationAction,
	UnsavedChangesGuard,
	UseUnsavedChangesGuardOptions,
} from './browser/useUnsavedChangesGuard';
