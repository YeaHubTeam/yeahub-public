'use client';

import { readCollectionsForSelect } from '@/app/_bff/selectors/actions';
import { CollectionSelect as CollectionSelectView } from '@/entities/collection';
import type { CollectionSelectProps } from '@/entities/collection';

export const CollectionSelect = (props: Omit<CollectionSelectProps, 'read'>) => (
	<CollectionSelectView {...props} read={readCollectionsForSelect} />
);
