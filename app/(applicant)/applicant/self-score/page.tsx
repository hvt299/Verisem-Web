'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { EmptyState } from '@/components/ui/EmptyState';
import { btnPrimary, btnSecondary, labelClass } from '@/components/ui/Dialog';
import { Skeleton } from '@/components/ui/Skeleton';
import OptionPicker from '@/components/pickers/OptionPicker';
import RemotePicker, { type RemoteOption, type RemotePage } from '@/components/pickers/RemotePicker';
import MentorPanel from '@/components/self-score/MentorPanel';
import ScoreReport, { ScoreSkeleton } from '@/components/self-score/ScoreReport';
import { ROUTES } from '@/constants/routes';
import { applicationService, type SelfScoreResult } from '@/features/application/application.service';
import { jobService } from '@/features/job/job.service';
import { useCredits } from '@/hooks/useCredits';
import { useSubscriptionPlans } from '@/hooks/useSubscriptionPlans';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';

const QUOTA_KEY = ['self-score-quota'];

const loadOpenJobs = async (q: string, page: number): Promise<RemotePage> => {
    const { items, total_pages } = await jobService.getPublicJobs({ status: 'open', q, page, page_size: 20 });
    return { options: items.map(job => ({ value: job.id, label: job.title, hint: job.company_name })), hasMore: page < total_pages };
};

/** The pair a report is about: the choices above it may change afterwards. */
interface Report extends SelfScoreResult { job: RemoteOption; cv: { id: string; name: string } }

export default function SelfScorePage() {
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const { canUseAiCvReview } = useCredits();
    const { data: plansRes } = useSubscriptionPlans('applicant');
    const mentorPlan = plansRes?.data?.find((p: any) => p.features?.can_use_ai_cv_review)?.name?.replace('App ', '') || 'Plus';

    const library = useQuery({ queryKey: ['cv-library'], queryFn: () => applicationService.getMyCvLibrary() });
    const cvs = library.data || [];
    // Counted by the server, on the calendar day of Vietnam.
    const { data: quota, isError: quotaFailed } = useQuery({ queryKey: QUOTA_KEY, queryFn: () => applicationService.getSelfScoreQuota(), staleTime: 0 });
    const outOfTurns = quota?.remaining === 0;

    const [job, setJob] = useState<RemoteOption | null>(null);
    const [cvId, setCvId] = useState('');
    const [isScoring, setIsScoring] = useState(false);
    const [report, setReport] = useState<Report | null>(null);
    const [error, setError] = useState('');
    const [hasScored, setHasScored] = useState(false); // from the first report on, the form is a bar above it

    const nameOf = (cv: any) => cv.display_name || cv.filename;

    const handleScore = async () => {
        const cv = cvs.find(c => c.id === cvId);
        if (!job || !cv || isScoring) return;
        setIsScoring(true);
        setReport(null);
        setError('');
        try {
            const result = await applicationService.selfScore(job.value, cvId);
            if (result.quota) queryClient.setQueryData(QUOTA_KEY, result.quota);
            setReport({ ...result, job, cv: { id: cvId, name: nameOf(cv) } });
            setHasScored(true);
        } catch (e: any) {
            queryClient.invalidateQueries({ queryKey: QUOTA_KEY });
            const detail = e.response?.data?.detail;
            setError(typeof detail === 'string' ? detail : t('applicant.self_score.score_error'));
        } finally {
            setIsScoring(false);
        }
    };

    const turns = (
        <p className={cn('text-sm tabular-nums', outOfTurns ? 'font-medium text-warning-700 dark:text-warning-400' : 'text-text-muted')} aria-live="polite">
            {quota ? t('applicant.self_score.turns_left', { left: quota.remaining, limit: quota.limit }) : quotaFailed ? t('applicant.self_score.quota_error') : ' '}
        </p>
    );

    const jobField = (
        <div className="min-w-0">
            <label htmlFor="self-score-job" className={labelClass}>{t('applicant.self_score.step_job')}</label>
            <RemotePicker
                id="self-score-job" label={t('applicant.self_score.step_job')} placeholder={t('applicant.self_score.select_job')} searchPlaceholder={t('applicant.self_score.search_job')}
                cacheKey="open-jobs" load={loadOpenJobs} value={job} onChange={setJob} disabled={isScoring}
            />
        </div>
    );
    const cvField = (
        <div className="min-w-0">
            <label htmlFor="self-score-cv" className={labelClass}>{t('applicant.self_score.step_cv')}</label>
            {library.isPending ? <Skeleton className="h-11 rounded-xl!" /> : library.isError ? (
                <p className="text-sm text-text-muted">{t('pickers.error')} <button type="button" onClick={() => library.refetch()} className="font-semibold text-primary-700 hover:underline dark:text-primary-300">{t('pickers.retry')}</button></p>
            ) : cvs.length === 0 ? (
                <p className="text-sm leading-6 text-text-muted">{t('applicant.self_score.no_cv')} <Link href={ROUTES.APPLICANT_CV_LIBRARY} className="font-semibold text-primary-700 hover:underline dark:text-primary-300">{t('applicant.self_score.no_cv_link')}</Link></p>
            ) : (
                <OptionPicker
                    id="self-score-cv" label={t('applicant.self_score.step_cv')} placeholder={t('applicant.self_score.select_cv')} clearable={false} disabled={isScoring}
                    groups={[{ options: cvs.map(c => ({ value: c.id, label: nameOf(c) })) }]} value={cvId ? [cvId] : []} onChange={([id]) => setCvId(id || '')}
                />
            )}
        </div>
    );
    const button = (
        <button type="button" onClick={handleScore} disabled={isScoring || !job || !cvId || outOfTurns} className={cn(btnPrimary, 'min-h-11 w-full disabled:cursor-not-allowed')}>
            {isScoring ? t('applicant.self_score.analyzing') : outOfTurns ? t('applicant.self_score.no_turns') : hasScored ? t('applicant.self_score.score_again') : t('applicant.self_score.start')}
        </button>
    );

    const outcome = isScoring ? <ScoreSkeleton compact={!hasScored} /> : error ? (
        <EmptyState art="cv" title={t('applicant.self_score.error_title')} description={error} action={!outOfTurns && <button type="button" onClick={handleScore} className={btnSecondary}>{t('pickers.retry')}</button>} />
    ) : report ? (
        <div className="space-y-6 animate-in fade-in duration-300">
            <ScoreReport result={report.ai_score} fraudAnalysis={report.fraud_analysis} semanticPartial={!!report.semantic_partial} jobLabel={report.job.label} cvLabel={report.cv.name} />
            <MentorPanel key={`${report.job.value}-${report.cv.id}`} jobId={report.job.value} cvId={report.cv.id} planName={mentorPlan} />
        </div>
    ) : (
        <EmptyState art="cv" title={t('applicant.self_score.empty_title')} description={t('applicant.self_score.empty_desc')} />
    );

    return (
        <div className="space-y-6 pb-8">
            <header>
                <h1 className="text-2xl font-semibold tracking-tight text-text">{t('applicant.self_score.title')}</h1>
                <p className="mt-1 text-sm text-text-muted">{t('applicant.self_score.subtitle')}</p>
            </header>

            {hasScored ? (
                <>
                    <section className="rounded-xl border border-border bg-surface p-5" aria-label={t('applicant.self_score.form')}>
                        <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)_13rem] lg:items-end">{jobField}{cvField}{button}</div>
                        <div className="mt-3">{turns}</div>
                    </section>
                    {outcome}
                </>
            ) : (
                <div className="grid items-start gap-6 lg:grid-cols-12">
                    <section className="space-y-5 rounded-xl border border-border bg-surface p-5 lg:col-span-5" aria-label={t('applicant.self_score.form')}>
                        {jobField}
                        {cvField}
                        <div className="space-y-3 pt-1">{button}{turns}</div>
                        <p className="border-t border-border pt-4 text-sm leading-6 text-text-muted"><span className="font-semibold text-text">{t('applicant.self_score.what_title')}</span> {t('applicant.self_score.what_desc')}</p>
                    </section>
                    <div className="min-w-0 lg:col-span-7">{outcome}</div>
                </div>
            )}

            {/* After a score, the AI Mentor panel makes this offer itself */}
            {!canUseAiCvReview && !hasScored && (
                <section className="flex flex-col items-start justify-between gap-5 rounded-xl border border-border bg-surface p-5 md:flex-row md:items-center">
                    <div>
                        <h2 className="text-[15px] font-semibold text-text">{t('applicant.self_score.upsell_title')}</h2>
                        <p className="mt-1 max-w-2xl text-sm leading-6 text-text-muted">{t('applicant.self_score.upsell_before')}<strong className="font-semibold text-text">{mentorPlan}</strong>{t('applicant.self_score.upsell_after')}</p>
                    </div>
                    <Link href={ROUTES.APPLICANT_BILLING} className={cn(btnSecondary, 'shrink-0')}>{t('applicant.self_score.mentor_plan', { plan: mentorPlan })}</Link>
                </section>
            )}
        </div>
    );
}
