'use client';

import Link from 'next/link';
import StatusBadge from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import Panel, { PanelLink } from '@/components/ui/Panel';
import { btnSecondary } from '@/components/ui/Dialog';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/utils/utils';
import { useTranslation } from '@/store/useLanguageStore';

interface RecentApplicationsProps {
    applications: any[];
    className?: string;
}

export default function RecentApplications({ applications, className }: RecentApplicationsProps) {
    const { t, language } = useTranslation();
    const recentApps = applications.slice(0, 7);
    const isShort = recentApps.length < 5; // rows keep their height; what is left suggests the next step

    return (
        <Panel
            flush
            className={cn('h-full', className)}
            title={t('applicant.overview.recent.title')}
            hint={t('applicant.overview.recent.subtitle')}
            action={<PanelLink href={ROUTES.APPLICANT_APPLICATIONS}>{t('applicant.overview.view_all')}</PanelLink>}
        >
            {recentApps.length > 0 ? (
                <div className="flex h-full flex-col">
                    <ul className={cn('flex flex-col divide-y divide-border', isShort ? 'border-b border-border' : 'flex-1')}>
                        {recentApps.map(app => {
                            const appliedDate = app.applied_at?.$date || app.applied_at;
                            return (
                                <li key={app.id} className="flex flex-1 flex-col">
                                    <Link href={ROUTES.PUBLIC_JOB_DETAIL(app.job_id)} target="_blank" className="flex flex-1 flex-col justify-center gap-2 px-5 py-3.5 transition-colors hover:bg-surface-hover focus-visible:-outline-offset-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                                        <span className="min-w-0">
                                            <span className="block truncate font-medium text-text">{app.job_title || t('applicant.overview.position_pending')}</span>
                                            <span className="mt-1 block truncate text-sm text-text-muted">
                                                {app.company_name || t('applicant.overview.anonymous_company')}, {appliedDate ? new Date(appliedDate).toLocaleDateString(language === 'EN' ? 'en-US' : 'vi-VN') : t('applicant.common.unknown')}
                                            </span>
                                        </span>
                                        <span className="shrink-0"><StatusBadge status={app.status || 'new'} /></span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                    {isShort && (
                        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-5 py-6 text-center">
                            <p className="max-w-sm text-sm text-text-muted">{t('applicant.overview.recent.more_hint')}</p>
                            <Link href={ROUTES.PUBLIC_JOBS} className={btnSecondary}>{t('applicant.overview.recent.find_jobs')}</Link>
                        </div>
                    )}
                </div>
            ) : (
                <EmptyState
                    compact
                    className="h-full"
                    art="jobs"
                    title={t('applicant.overview.recent.empty')}
                    description={t('applicant.overview.recent.empty_desc')}
                    action={<PanelLink href={ROUTES.PUBLIC_JOBS}>{t('applicant.overview.recent.explore')}</PanelLink>}
                />
            )}
        </Panel>
    );
}
