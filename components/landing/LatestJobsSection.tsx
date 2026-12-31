'use client';

import { useState } from 'react';
import { PublicJobsSort } from '@/features/job/job.service';
import { usePublicJobsPage } from '@/features/job/usePublicJobsPage';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';
import JobShelf from '@/components/jobs/JobShelf';

/** Latest jobs, paged on the server (P3-1d). */
export default function LatestJobsSection({ pageSize = 6, className }: { pageSize?: number; className?: string }) {
    const { t } = useTranslation();
    const [sort, setSort] = useState<PublicJobsSort>('newest');
    const data = usePublicJobsPage({ sort }, pageSize);

    return (
        <JobShelf
            title={t('landing.latest_jobs.title')}
            subtitle={t('landing.latest_jobs.subtitle')}
            viewAllHref={ROUTES.PUBLIC_JOBS}
            sort={sort}
            onSortChange={setSort}
            sortOptions={[
                { value: 'newest', label: t('landing.latest_jobs.sort_latest') },
                { value: 'salary_high', label: t('landing.latest_jobs.sort_salary') },
            ]}
            data={data}
            className={className}
        />
    );
}
