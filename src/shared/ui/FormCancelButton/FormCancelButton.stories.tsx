import type { Meta, StoryObj } from '@storybook/nextjs';
import { FormProvider, useForm } from 'react-hook-form';

import { Input } from '@/shared/ui/Input';

import { FormCancelButton } from './FormCancelButton';
import { FormCancelButtonSkeleton } from './FormCancelButton.skeleton';

const Example = ({ disabled = false }: { disabled?: boolean }) => {
	const methods = useForm({ defaultValues: { value: 'Исходное значение' } });
	return (
		<FormProvider {...methods}>
			<Input label="Измените значение" {...methods.register('value')} />
			<FormCancelButton disabled={disabled} />
		</FormProvider>
	);
};
const meta = { title: 'UI/Forms/FormCancelButton', component: Example } satisfies Meta<
	typeof Example
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {};
export const Disabled: Story = { args: { disabled: true } };
export const Skeleton: Story = { render: () => <FormCancelButtonSkeleton /> };
