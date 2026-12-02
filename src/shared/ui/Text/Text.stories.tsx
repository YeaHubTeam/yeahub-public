import type { Meta, StoryObj } from '@storybook/nextjs';

import { Text, type TextProps, textMaxRows, variantToTagMapping } from '@/shared/ui/Text/Text';

const meta: Meta<typeof Text> = {
	title: 'UI/Data Display/Text',
	component: Text,
	parameters: {
		layout: 'centered',
	},
	tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Variant: Story = {
	render: () => (
		<div>
			{Object.keys(variantToTagMapping).map((variant) => (
				<Text key={variant} variant={variant as TextProps['variant']}>
					{variant}
				</Text>
			))}
		</div>
	),
};

export const MaxRows: Story = {
	render: () => (
		<div style={{ display: 'grid', gap: '16px' }}>
			{textMaxRows.map((rows) => (
				<Text key={rows} variant="body1" maxRows={rows}>
					Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec non diam nec neque
					efficitur ultrices. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec non
					diam nec neque efficitur ultrices. Lorem ipsum dolor sit amet, consectetur adipiscing
					elit. Donec non diam nec neque efficitur ultrices. Lorem ipsum dolor sit amet, consectetur
					adipiscing elit. Donec non diam nec neque efficitur ultrices. Lorem ipsum dolor sit amet,
					consectetur adipiscing elit. Donec non diam nec neque efficitur ultrices. Lorem ipsum
					dolor sit amet, consectetur adipiscing elit. Donec non diam nec neque efficitur
					consectetur adipiscing elit. Donec non diam nec neque efficitur ultrices.
				</Text>
			))}
		</div>
	),
};

export const Colors: Story = {
	render: () => (
		<div>
			<Text variant="body1" color="black-900">
				Основной текст
			</Text>
			<Text variant="body1" color="purple-700">
				Акцентный текст
			</Text>
			<Text variant="body1" color="red-700">
				Ошибка
			</Text>
		</div>
	),
};

export const Typography: Story = {
	render: () => (
		<div>
			{(['head1', 'head2', 'head3', 'body1', 'body3', 'body6'] as const).map((variant) => (
				<div key={variant}>
					<Text variant={variant} typography="standard">
						{variant} standard — Текст
					</Text>
					<Text variant={variant} typography="spacious">
						{variant} spacious — Текст
					</Text>
				</div>
			))}
		</div>
	),
};
