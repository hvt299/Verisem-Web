'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Building2 } from 'lucide-react';
import apiClient from '@/lib/api-client';
import { formatSalaryRange } from '@/utils/format';
import { EmptyState } from '@/components/ui/EmptyState';
import Panel, { PanelLink } from '@/components/ui/Panel';
import { Skeleton } from '@/components/ui/Skeleton';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';

interface RecommendedJobsProps {
    profile: any;
}

export default function RecommendedJobs({ profile }: RecommendedJobsProps) {
    const { t } = useTranslation();
    const [jobs, setJobs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchRecommendedJobs = async () => {
            try {
                // P3 3.5: ranked by the skills of the applicant's CVs (was: the newest jobs of the platform)
                const res = await apiClient.get('/apply/jobs/recommended');
                const allJobs = res.data?.data || res.data || [];
                setJobs(Array.isArray(allJobs) ? allJobs.slice(0, 4) : []);
            } catch (error) {
                console.error('Lỗi khi tải danh sách việc làm gợi ý', error);
                setJobs([]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchRecommendedJobs();
    }, [profile]);

    return (
        <Panel
            flush
            className="h-full"
            title={t('applicant.overview.recommended.title')}
            hint={t('applicant.overview.recommended.subtitle')}
            action={<PanelLink href={ROUTES.PUBLIC_JOBS}>{t('applicant.overview.view_all')}</PanelLink>}
        >
            {isLoading ? (
                <div className="space-y-3 p-5"><Skeleton className="h-16" /><Skeleton className="h-16" /><Skeleton className="h-16" /></div>
            ) : jobs.length > 0 ? (
                <ul className="divide-y divide-border">
                    {jobs.map(job => (
                        <li key={job.id}>
                            <Link href={ROUTES.PUBLIC_JOB_DETAIL(job.id)} target="_blank" className="group flex gap-3.5 px-5 py-4 transition-colors hover:bg-surface-hover focus-visible:-outline-offset-2">
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white p-1">
                                    {job.company_logo ? <img src={job.company_logo} alt="" className="h-full w-full object-contain" loading="lazy" /> : <Building2 className="h-5 w-5 text-slate-400" />}
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="line-clamp-2 text-sm font-semibold leading-snug text-text group-hover:text-primary-600 dark:group-hover:text-primary-400">{job.title || t('applicant.overview.position_pending')}</span>
                                    <span className="mt-1 block truncate text-xs text-text-muted">{job.company_name || t('applicant.overview.anonymous_company')}, {job.location?.province_name || t('applicant.overview.recommended.flexible_location')}</span>
                                    <span className="mt-1.5 block text-sm font-semibold text-success-700 dark:text-success-400">{formatSalaryRange(job.salary)}</span>
                                    {Array.isArray(job.matched_skills) && job.matched_skills.length > 0 && (
                                        <span className="mt-1.5 block truncate text-xs text-text-muted">{t('applicant.overview.recommended.matched')}: <mark className="vs-mark">{job.matched_skills.slice(0, 3).join(', ')}</mark></span>
                                    )}
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : (
                <EmptyState
                    compact
                    art="search"
                    title={t('applicant.overview.recommended.empty')}
                    description={t('applicant.overview.recommended.empty_desc')}
                    action={<PanelLink href={ROUTES.APPLICANT_CV_LIBRARY}>{t('common.sidebar.applicant.cv_library')}</PanelLink>}
                />
            )}
        </Panel>
    );
}
