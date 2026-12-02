import type { Meta, StoryObj } from '@storybook/nextjs';

import { KeywordsList } from './KeywordsList';
import { KeywordsListSkeleton } from './KeywordsList.skeleton';

const meta = {
	title: 'UI/Filters/KeywordsList',
	component: KeywordsList,
	args: { keywords: ['react', 'typescript', 'next.js'] },
} satisfies Meta<typeof KeywordsList>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { keywords: [] } };
export const Skeleton: Story = { render: () => <KeywordsListSkeleton /> };
