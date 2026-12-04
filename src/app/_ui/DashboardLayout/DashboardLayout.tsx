import { ManagementLayout } from '@/widgets/ManagementLayout';
import type { ManagementLayoutProps, ManagementNavigationGroup } from '@/widgets/ManagementLayout';

export type DashboardNavigationGroup = ManagementNavigationGroup;

export interface DashboardLayoutProps extends Omit<ManagementLayoutProps, 'groups'> {
	/** Personal navigation, supplied by the page composition. */
	groups: DashboardNavigationGroup[];
	/** Optional navigation for the current learning context; replaces the personal menu. */
	contextGroups?: DashboardNavigationGroup[];
}

/** Workspace composition only; access checks and profile data belong to the caller. */
export const DashboardLayout = ({ groups, contextGroups, ...props }: DashboardLayoutProps) => (
	<ManagementLayout {...props} groups={contextGroups ?? groups} />
);
