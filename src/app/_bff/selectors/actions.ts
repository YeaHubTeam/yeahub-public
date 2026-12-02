'use server';

import { readSelectorForSession } from './reads.server';

export async function readUsersForSelect(input: unknown) {
	return readSelectorForSession('users', input);
}

export async function readCollectionsForSelect(input: unknown) {
	return readSelectorForSession('collections', input);
}
