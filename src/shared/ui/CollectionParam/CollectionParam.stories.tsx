import type { Meta, StoryObj } from '@storybook/nextjs';

import { CollectionParam } from './CollectionParam';
import { CollectionParamSkeleton } from './CollectionParam.skeleton';

const meta = {
	title: 'UI/Data Display/CollectionParam',
	component: CollectionParam,
	args: { label: 'Параметр' },
	decorators: [
		(Story) => (
			<ul>
				<Story />
			</ul>
		),
	],
} satisfies Meta<typeof CollectionParam>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Skeleton: Story = { render: () => <CollectionParamSkeleton /> };
