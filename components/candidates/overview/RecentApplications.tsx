'use client';

import Link from 'next/link';
import StatusBadge from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import Panel, { PanelLink } from '@/components/ui/Panel';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';

interface RecentApplicationsProps {
    applications: any[];
    className?: string;
}

export default function RecentApplications({ applications, className }: RecentApplicationsProps) {
    const { t, language } = useTranslation();
    const recentApps = applications.slice(0, 5);

    return (
        <Panel
            flush
            className={className}
            title={t('applicant.overview.recent.title')}
            hint={t('applicant.overview.recent.subtitle')}
            action={<PanelLink href={ROUTES.APPLICANT_APPLICATIONS}>{t('applicant.overview.view_all')}</PanelLink>}
        >
            {recentApps.length > 0 ? (
                <ul className="divide-y divide-border">
                    {recentApps.map(app => {
                        const appliedDate = app.applied_at?.$date || app.applied_at;
                        return (
                            <li key={app.id}>
                                <Link href={ROUTES.PUBLIC_JOB_DETAIL(app.job_id)} target="_blank" className="flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-surface-hover focus-visible:-outline-offset-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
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
            ) : (
                <EmptyState
                    compact
                    art="jobs"
                    title={t('applicant.overview.recent.empty')}
                    description={t('applicant.overview.recent.empty_desc')}
                    action={<PanelLink href={ROUTES.PUBLIC_JOBS}>{t('applicant.overview.recent.explore')}</PanelLink>}
                />
            )}
        </Panel>
    );
}
