import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';
import { Controller, FormProvider, useForm } from 'react-hook-form';

import { Button } from '@/shared/ui/Button';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Dropdown, Option } from '@/shared/ui/Dropdown';
import { FormCancelButton } from '@/shared/ui/FormCancelButton';
import { Input } from '@/shared/ui/Input';
import { Radio } from '@/shared/ui/Radio';
import { TextArea } from '@/shared/ui/TextArea';

import { FormControl } from './FormControl';

type Values = {
	title: string;
	description: string;
	category: string;
	accepted: boolean;
	format: string;
};
const FormExample = () => {
	const [result, setResult] = useState('');
	const methods = useForm<Values>({
		defaultValues: { title: '', description: '', category: '', accepted: false, format: 'online' },
		resolver: (values) =>
			Promise.resolve({
				values: values.title.trim() ? values : {},
				errors: values.title.trim()
					? {}
					: { title: { type: 'required', message: 'Это поле обязательно для заполнения' } },
			}),
	});
	return (
		<FormProvider {...methods}>
			<form
				style={{ display: 'grid', gap: 16, maxWidth: 520 }}
				onSubmit={(event) => {
					void methods.handleSubmit((values) => setResult(JSON.stringify(values)))(event);
				}}
			>
				<FormControl name="title" control={methods.control} label="Название *">
					{(field, error) => <Input {...field} id="title" label="Название" error={error} />}
				</FormControl>
				<label htmlFor="description">Описание</label>
				<TextArea id="description" {...methods.register('description')} />
				<Controller
					name="category"
					control={methods.control}
					render={({ field }) => (
						<Dropdown
							label="Категория"
							value={field.value}
							onSelect={(value) => field.onChange(String(value))}
						>
							<Option value="course" label="Курс" />
							<Option value="article" label="Статья" />
						</Dropdown>
					)}
				/>
				<Controller
					name="accepted"
					control={methods.control}
					render={({ field }) => (
						<Checkbox
							label="Подтверждаю"
							checked={field.value}
							onChange={(event) => field.onChange(event.currentTarget.checked)}
						/>
					)}
				/>
				<Controller
					name="format"
					control={methods.control}
					render={({ field }) => (
						<div>
							<Radio
								label="Онлайн"
								checked={field.value === 'online'}
								onChange={() => field.onChange('online')}
							/>
							<Radio
								label="Офлайн"
								checked={field.value === 'offline'}
								onChange={() => field.onChange('offline')}
							/>
						</div>
					)}
				/>
				<Input label="Недоступно" disabled value="Недоступное поле" readOnly />
				<div>
					<Button type="submit">Сохранить</Button> <FormCancelButton />
				</div>
				{result && <output>{result}</output>}
			</form>
		</FormProvider>
	);
};
const meta = {
	title: 'UI/Forms/FormControl',
	component: FormExample,
	parameters: {
		docs: {
			description: {
				component: 'Локальная демонстрационная форма с React Hook Form. Данные не отправляются.',
			},
		},
	},
} satisfies Meta<typeof FormExample>;
export default meta;
export const CompositeForm: StoryObj<typeof meta> = {};
