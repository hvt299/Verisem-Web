import apiClient from '@/lib/api-client';

export interface SearchHit {
    id: string;
    title: string;
    subtitle?: string | null;
    status?: string | null;
    /** Candidates: the job they applied to. */
    job_id?: string;
    /** Interview rounds: when. */
    at?: string;
}

export type SearchGroupKey = 'hr_jobs' | 'candidates' | 'interviews' | 'applications' | 'cvs' | 'jobs' | 'public_companies' | 'companies' | 'users' | 'orders' | 'tickets' | 'posts';

export interface SearchGroup {
    key: SearchGroupKey;
    items: SearchHit[];
}

export const searchService = {
    quick: async (q: string, signal?: AbortSignal): Promise<SearchGroup[]> =>
        (await apiClient.get('/search/quick', { params: { q }, signal })).data.groups,
};
