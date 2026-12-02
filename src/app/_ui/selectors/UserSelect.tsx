'use client';

import { readUsersForSelect } from '@/app/_bff/selectors/actions';
import { UserSelect as UserSelectView } from '@/entities/user';
import type { UserSelectProps } from '@/entities/user';

export const UserSelect = (props: Omit<UserSelectProps, 'read'>) => (
	<UserSelectView {...props} read={readUsersForSelect} />
);
