'use client';

import { useEffect, useState } from 'react';
import { jobService, PublicJobsPage, PublicJobsQuery } from '@/features/job/job.service';

interface Loaded {
    requestKey: string;
    data: PublicJobsPage | null; // null: the request failed
}

/**
 * One page of public jobs, fetched from the server (P3-1d). Changing the query goes back to
 * page 1 without first fetching the old page number for the new query. While a new page loads,
 * the previous one stays on screen and `isLoading` is true.
 */
export function usePublicJobsPage(query: Omit<PublicJobsQuery, 'page' | 'page_size'>, pageSize: number) {
    const key = JSON.stringify(query);
    const [pageState, setPageState] = useState({ key, page: 1 });
    const page = pageState.key === key ? pageState.page : 1;
    const [attempt, setAttempt] = useState(0);
    const requestKey = `${key}|${page}|${pageSize}|${attempt}`;

    const [loaded, setLoaded] = useState<Loaded | null>(null);

    useEffect(() => {
        let cancelled = false;
        jobService.getPublicJobs({ ...(JSON.parse(key) as PublicJobsQuery), page, page_size: pageSize })
            .then((data) => { if (!cancelled) setLoaded({ requestKey, data }); })
            .catch(() => { if (!cancelled) setLoaded({ requestKey, data: null }); });
        return () => {
            cancelled = true;
        };
    }, [key, page, pageSize, requestKey]);

    const setPage = (next: number) => setPageState({ key, page: Math.max(1, next) });
    const data = loaded?.data;

    return {
        jobs: data?.items ?? [],
        total: data?.total ?? 0,
        totalPages: data?.total_pages ?? 0,
        page,
        setPage,
        isLoading: loaded?.requestKey !== requestKey,
        retry: () => setAttempt(n => n + 1),
        hasError: loaded !== null && loaded.data === null,
    };
}
