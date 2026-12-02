import type { ComponentType } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';

import * as Icons from './index';

const ComponentsCatalog = () => (
	<section>
		<h1>SVG components</h1>
		<p>Все public exports; isCurrentColor показан отдельно, где поддерживается.</p>
		<div
			style={{
				display: 'grid',
				gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))',
				gap: 12,
			}}
		>
			{Object.entries(Icons).map(([name, value]) => {
				const Component = value as ComponentType<{
					activeStep: number;
					isCurrentColor: boolean;
					className: string;
				}>;
				return (
					<div key={name} style={{ padding: 12, border: '1px solid var(--border-color)' }}>
						<b>{name}</b>
						<div>
							<Component activeStep={1} isCurrentColor={false} className="" />
						</div>
						{['MenuIcon', 'OpenIcon', 'ProfileIcon', 'SignOutIcon', 'UserPlusIcon'].includes(
							name,
						) && (
							<div style={{ color: 'var(--color-purple-700)' }}>
								<Component activeStep={1} isCurrentColor className="" /> isCurrentColor
							</div>
						)}
					</div>
				);
			})}
		</div>
		<h2>StepIndicatorIcon: activeStep</h2>
		<div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
			{[0, 1, 2, 3, 4, 5].map((step) => (
				<div key={step}>
					<Icons.StepIndicatorIcon activeStep={step} />
					<p>{step}</p>
				</div>
			))}
		</div>
	</section>
);
const meta = { title: 'Icons/Components', component: ComponentsCatalog } satisfies Meta<
	typeof ComponentsCatalog
>;
export default meta;
export const All: StoryObj<typeof meta> = {};
