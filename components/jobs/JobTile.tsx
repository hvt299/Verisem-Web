'use client';

import Link from 'next/link';
import { Building2, MapPin } from 'lucide-react';
import { Job } from '@/types';
import DeadlineText from '@/components/jobs/DeadlineText';
import { formatSalaryRange } from '@/utils/format';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';

export type TileJob = Partial<Job> & { company_name?: string; company_logo?: string };

/** Compact job: title, company, then the two facts an applicant compares first, pay and place. */
export default function JobTile({ job }: { job: TileJob }) {
    const { t, language } = useTranslation();
    const place = job.location?.country && job.location.country !== 'Việt Nam' ? job.location.country : job.location?.province_name;

    return (
        <Link href={ROUTES.PUBLIC_JOB_DETAIL(job.id!)} className="group card-hover flex h-full min-w-0 flex-col rounded-2xl border border-border bg-surface p-5">
            <div className="flex min-w-0 gap-3.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white p-1">
                    {job.company_logo
                        ? <img src={job.company_logo} alt="" className="h-full w-full object-contain" loading="lazy" />
                        : <Building2 className="h-5 w-5 text-slate-400" />}
                </span>
                <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug text-text transition-colors group-hover:text-primary-600 dark:group-hover:text-primary-400">{job.title}</h3>
                    <p className="mt-1 truncate text-sm text-text-muted">{job.company_name || t('landing.latest_jobs.anonymous_company')}</p>
                </div>
            </div>

            <p className="mt-4 text-[15px] font-semibold text-success-700 dark:text-success-400">{formatSalaryRange(job.salary, language)}</p>

            <div className="mt-3 flex items-center justify-between gap-3 border-t border-border pt-3 text-xs text-text-muted">
                <span className="flex min-w-0 items-center gap-1.5">
                    {place && <><MapPin className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{place}</span></>}
                </span>
                <span className="flex shrink-0 items-center gap-2">
                    {job.deadline && <DeadlineText deadline={job.deadline} ended={!!job.status && job.status !== 'open'} />}
                    {job.is_hot && <span className="rounded bg-badge-hot-bg px-1.5 py-0.5 text-[11px] font-semibold text-badge-hot-text">{t('jobs.card.hot')}</span>}
                </span>
            </div>
        </Link>
    );
}
