'use client';

import Link from 'next/link';
import { MapPin, Briefcase, Heart, Building2, Timer } from 'lucide-react';
import { Job } from '@/types';
import { formatSalaryRange, getDeadlineCountdown } from '@/utils/format';
import toast from 'react-hot-toast';
import { useUIStore } from '@/store/useUIStore';
import { useAuthStore } from '@/store/useAuthStore';
import { ROUTES } from '@/constants/routes';
import { JOB_BADGE_CONFIG } from '@/utils/tier-colors';
import { applicationService } from '@/features/application/application.service';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';

interface PublicJob extends Partial<Job> {
    company_name?: string;
    company_logo?: string;
}

interface JobCardProps {
    job: PublicJob;
    viewMode: 'list' | 'grid';
}

export default function JobCard({ job, viewMode }: JobCardProps) {
    const { openApplyModal } = useUIStore();
    const { user, savedJobIds, toggleSavedJob } = useAuthStore();
    const { language, t } = useTranslation();

    const isSaved = job.id ? savedJobIds.includes(job.id) : false;

    const handleSaveJob = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!user || user.role !== 'applicant') {
            toast.error(t('jobs.save_job_applicant_only', undefined, 'Vui lòng đăng nhập với tư cách ứng viên để lưu việc làm'));
            return;
        }

        if (!job.id) return;

        // Optimistic UI update
        toggleSavedJob(job.id);

        try {
            if (isSaved) {
                await applicationService.unsaveJob(job.id);
                toast.success(t('jobs.unsave_job_success', undefined, 'Đã bỏ lưu việc làm.'));
            } else {
                await applicationService.saveJob(job.id);
                toast.success(t('jobs.save_job_success', undefined, 'Đã lưu việc làm thành công.'));
            }
        } catch (error) {
            // Revert on failure
            toggleSavedJob(job.id);
            toast.error(t('jobs.save_job_error', undefined, 'Có lỗi xảy ra khi lưu việc làm.'));
        }
    };

    const isClosed = job.status === 'closed';
    const isExpired = Boolean(
        job.deadline &&
        new Date(job.deadline).getTime() < Date.now()
    ) || job.status === 'expired';
    const isClosedOrExpired = isClosed || isExpired;

    const statusBadge = isClosed
        ? JOB_BADGE_CONFIG.closed
        : isExpired
        ? JOB_BADGE_CONFIG.expired
        : JOB_BADGE_CONFIG.active;

    const badgeLabel = isClosed
        ? t('jobs.status.closed', undefined, 'Đã đóng')
        : isExpired
        ? t('jobs.status.expired', undefined, 'Hết hạn')
        : t('jobs.status.active', undefined, 'Đang mở');

    const handleApply = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (user && user.role !== 'applicant') {
            toast.error(
                t('jobs.hr_cannot_apply', undefined, 'Tài khoản Nhà tuyển dụng không thể ứng tuyển. Vui lòng đổi tài khoản.'),
                { id: 'role_error' }
            );
            return;
        }

        if (!job.id || !job.title) {
            toast.error(t('jobs.job_data_not_ready', undefined, 'Dữ liệu công việc chưa sẵn sàng, vui lòng thử lại'), {
                id: 'job_data_error',
            });
            return;
        }

        openApplyModal(job.id, job.title);
    };

    const locationLabel = job.location?.country && job.location.country !== 'Việt Nam'
        ? job.location.country
        : job.location?.province_name || t('common.status.nationwide') || 'Toàn quốc';

    const isHotActive = Boolean(job.is_hot && !isClosedOrExpired);
    const isGrid = viewMode === 'grid';
    const skills = job.required_skills || [];
    const facts = [
        { icon: MapPin, text: locationLabel },
        { icon: Timer, text: job.min_yoe ? `${job.min_yoe} ${t('jobs.details.years_exp')}` : t('jobs.details.experience_none') },
        ...(!isGrid && (job.job_level || job.work_mode) ? [{ icon: Briefcase, text: job.job_level || job.work_mode }] : []),
    ].filter((fact) => fact.text);
    const saveLabel = isSaved ? t('common.actions.saved') : t('common.actions.save');

    const saveButton = (
        <button
            type="button"
            onClick={handleSaveJob}
            title={saveLabel}
            aria-label={saveLabel}
            aria-pressed={isSaved}
            className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors', isSaved ? 'border-error-200 bg-error-50 text-error-600 dark:border-error-800 dark:bg-error-900/40 dark:text-error-300' : 'border-border text-text-muted hover:border-border-hover hover:text-error-600')}
        >
            <Heart className={cn('h-4 w-4', isSaved && 'animate-in zoom-in fill-current')} />
        </button>
    );
    const applyButton = (
        <button
            type="button"
            onClick={handleApply}
            disabled={isClosedOrExpired}
            className="h-9 rounded-lg border border-primary-200 px-4 text-sm font-semibold text-primary-600 transition-colors hover:border-primary-600 hover:bg-primary-600 hover:text-white disabled:border-border disabled:bg-surface-sunken disabled:text-text-muted dark:border-primary-800 dark:text-primary-300 dark:hover:border-primary-600 dark:hover:text-white"
        >
            {isClosedOrExpired ? t('jobs.card.expired') : t('jobs.card.apply_now')}
        </button>
    );
    const salary = <span className="font-semibold text-success-700 dark:text-success-400">{formatSalaryRange(job.salary, language)}</span>;
    const deadline = <span className="whitespace-nowrap text-xs text-text-muted">{job.deadline ? getDeadlineCountdown(job.deadline, language) : t('jobs.card.deadline_unlimited')}</span>;

    return (
        <article className={cn('rounded-2xl border border-border bg-surface p-4 sm:p-5', isClosedOrExpired ? 'opacity-75' : 'card-hover', isGrid && 'flex h-full flex-col')}>
            <div className="flex items-start gap-4">
                <Link href={ROUTES.PUBLIC_COMPANY_DETAIL(job.company_id!)} tabIndex={-1} aria-hidden="true" className={cn('flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white p-1', isGrid ? 'h-12 w-12' : 'h-14 w-14')}>
                    {job.company_logo
                        ? <img src={job.company_logo} alt="" className="h-full w-full object-contain" loading="lazy" />
                        : <Building2 className="h-6 w-6 text-slate-400" />}
                </Link>

                <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                            <h3 className="text-base font-semibold leading-snug" title={job.title}>
                                <Link href={ROUTES.PUBLIC_JOB_DETAIL(job.id!)} className={cn('text-text transition-colors hover:text-primary-600 dark:hover:text-primary-400', isGrid ? 'line-clamp-2' : 'line-clamp-2 sm:line-clamp-1')}>{job.title}</Link>
                            </h3>
                            <Link href={ROUTES.PUBLIC_COMPANY_DETAIL(job.company_id!)} title={job.company_name} className="mt-1 line-clamp-1 text-sm text-text-muted transition-colors hover:text-text">{job.company_name || t('companies.anonymous')}</Link>
                        </div>
                        {!isGrid && <div className="hidden shrink-0 text-right text-[15px] sm:block">{salary}</div>}
                    </div>

                    {!isGrid && <p className="mt-2 text-sm sm:hidden">{salary}</p>}

                    {!isGrid && (
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-text-muted">
                            {facts.map((fact) => <span key={fact.text} className="inline-flex items-center gap-1.5"><fact.icon className="h-3.5 w-3.5 shrink-0" />{fact.text}</span>)}
                        </div>
                    )}
                </div>
            </div>

            {isGrid && (
                <div className="mt-4 space-y-2 text-sm">
                    <p className="text-[15px]">{salary}</p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-text-muted">
                        {facts.map((fact) => <span key={fact.text} className="inline-flex items-center gap-1.5"><fact.icon className="h-3.5 w-3.5 shrink-0" />{fact.text}</span>)}
                    </div>
                </div>
            )}

            <div className={cn('flex flex-wrap items-center justify-between gap-x-4 gap-y-3', isGrid ? 'mt-auto pt-4' : 'mt-4 border-t border-border pt-3.5')}>
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    {isHotActive && <span className="rounded bg-badge-hot-bg px-2 py-0.5 text-xs font-semibold text-badge-hot-text">{t('jobs.card.hot')}</span>}
                    {isClosedOrExpired && <span className={cn('rounded border px-2 py-0.5 text-xs font-semibold', statusBadge.bg, statusBadge.text, statusBadge.border)}>{badgeLabel}</span>}
                    {skills.slice(0, 3).map((skill: any, idx: number) => (
                        <span key={idx} className="max-w-44 truncate rounded bg-surface-sunken px-2 py-0.5 text-xs text-text-muted">{typeof skill === 'string' ? skill : skill.name}</span>
                    ))}
                    {skills.length > 3 && <span className="text-xs text-text-muted">+{skills.length - 3}</span>}
                </div>
                <div className={cn('flex items-center gap-2.5', isGrid && 'w-full justify-between border-t border-border pt-3.5')}>
                    {deadline}
                    <span className="flex items-center gap-2">{applyButton}{saveButton}</span>
                </div>
            </div>
        </article>
    );
}
