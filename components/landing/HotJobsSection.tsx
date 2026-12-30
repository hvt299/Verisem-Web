'use client';

import { useState } from 'react';
import { PublicJobsSort } from '@/features/job/job.service';
import { usePublicJobsPage } from '@/features/job/usePublicJobsPage';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';
import JobShelf from '@/components/jobs/JobShelf';

/** Hot jobs, paged on the server (P3-1d). */
export default function HotJobsSection({ pageSize = 6, className }: { pageSize?: number; className?: string }) {
    const { t } = useTranslation();
    const [sort, setSort] = useState<PublicJobsSort>('newest');
    const data = usePublicJobsPage({ is_hot: true, sort }, pageSize);

    return (
        <JobShelf
            title={t('landing.hot_jobs.title')}
            subtitle={t('landing.hot_jobs.subtitle')}
            viewAllHref={`${ROUTES.PUBLIC_JOBS}?jobType=hot`}
            sort={sort}
            onSortChange={setSort}
            sortOptions={[
                { value: 'newest', label: t('landing.hot_jobs.sort_latest') },
                { value: 'salary_high', label: t('landing.hot_jobs.sort_salary') },
            ]}
            data={data}
            className={className}
        />
    );
}
