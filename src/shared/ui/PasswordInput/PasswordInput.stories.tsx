import type { Meta, StoryObj } from '@storybook/nextjs';
import { FormProvider, useForm } from 'react-hook-form';

import { PasswordInput } from './PasswordInput';
import { PasswordInputSkeleton } from './PasswordInput.skeleton';

const Example = () => {
	const methods = useForm({ defaultValues: { password: '' } });
	return (
		<FormProvider {...methods}>
			<PasswordInput name="password" label="Пароль" placeholder="Введите пароль" />
		</FormProvider>
	);
};
const meta = { title: 'UI/Forms/PasswordInput', component: Example } satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {};
export const Skeleton: Story = { render: () => <PasswordInputSkeleton /> };
