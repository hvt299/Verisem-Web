import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/useAuthStore';
import { UserRole } from '@/types';
import { workspaceService } from './workspace.service';

export const WORKSPACE_KEY = ['company-workspace'];
export const INVITATIONS_KEY = ['company-invitations'];

/** Templates and rules of the signed-in HR's company; asks nothing for other roles. */
export function useWorkspace() {
    const role = useAuthStore(s => s.user?.role);
    const query = useQuery({
        queryKey: WORKSPACE_KEY, queryFn: workspaceService.get, staleTime: 60_000,
        enabled: role === UserRole.HR_OWNER || role === UserRole.HR_MEMBER,
    });
    const isMember = role === UserRole.HR_MEMBER;
    return { ...query, needsApproval: isMember && !!query.data?.offer_approval, needsJobApproval: isMember && !!query.data?.job_approval };
}
