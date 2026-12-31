'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Panel from '@/components/ui/Panel';
import { btnSecondary } from '@/components/ui/Dialog';
import { ROUTES } from '@/constants/routes';
import { applicationService } from '@/features/application/application.service';
import { useCredits } from '@/hooks/useCredits';
import { useTranslation } from '@/store/useLanguageStore';
import { AiMentorReview } from '@/types';
import { cn } from '@/utils/utils';

const COST = 1; // action_costs.APPLICANT_AI_CV_REVIEW

/** AI Mentor for the pair that was scored: how to rewrite sentences of the CV for this job. */
export default function MentorPanel({ jobId, cvId, planName }: { jobId: string; cvId: string; /** The first plan that includes it. */ planName: string }) {
    const { t } = useTranslation();
    const { canUseAiCvReview, checkCredits, invalidateCredits } = useCredits();
    const [review, setReview] = useState<AiMentorReview | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const ask = async () => {
        if (isLoading || !checkCredits(COST, 'AI Mentor')) return;
        setIsLoading(true);
        try {
            const res = await applicationService.aiMentor(jobId, cvId);
            setReview(res.data);
            if (res.credits_charged > 0) {
                invalidateCredits();
                toast.success(t('applicant.self_score.mentor_done', { credits: res.credits_charged }));
            } else {
                toast.success(t('applicant.self_score.mentor_reopened'));
            }
        } catch (error: any) {
            toast.error(error.response?.data?.detail || t('applicant.self_score.mentor_busy'));
        } finally {
            setIsLoading(false);
        }
    };

    const action = !canUseAiCvReview
        ? <Link href={ROUTES.APPLICANT_BILLING} className={cn(btnSecondary, 'whitespace-nowrap')}>{t('applicant.self_score.mentor_plan', { plan: planName })}</Link>
        : !review && (
            <button type="button" onClick={ask} disabled={isLoading} className={cn(btnSecondary, 'whitespace-nowrap')}>
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {isLoading ? t('applicant.self_score.analyzing') : t('applicant.self_score.mentor_get', { cost: COST })}
            </button>
        );

    return (
        <Panel title={t('applicant.self_score.mentor_title')}>
            {!review ? (
                <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
                    <p className="max-w-2xl text-sm leading-6 text-text-muted">
                        {canUseAiCvReview ? t('applicant.self_score.mentor_intro') : t('applicant.self_score.mentor_lock_desc', { plan: planName, cost: COST })}
                    </p>
                    <div className="shrink-0">{action}</div>
                </div>
            ) : (
                <div className="space-y-5 text-sm leading-6">
                    {review.summary && <p className="text-text">{review.summary}</p>}
                    {review.missing_skills?.length > 0 && (
                        <p className="text-text-muted"><span className="font-semibold text-text">{t('applicant.self_score.mentor_missing')}</span> {review.missing_skills.join(', ')}. {t('applicant.self_score.mentor_missing_note')}</p>
                    )}
                    <ol className="divide-y divide-border border-t border-border">
                        {review.suggestions.map((s, index) => (
                            <li key={index} className="grid gap-4 py-5 lg:grid-cols-2 lg:gap-8">
                                <div>
                                    <p className="mb-1 text-xs font-semibold text-text-muted">{t('applicant.self_score.mentor_original')}</p>
                                    <p className="text-text"><mark className="vs-mark">{s.original}</mark></p>
                                    {s.issue && <p className="mt-2 text-xs leading-5 text-text-muted">{t('applicant.self_score.why', { issue: s.issue })}</p>}
                                </div>
                                <div>
                                    <p className="mb-1 text-xs font-semibold text-text-muted">{t('applicant.self_score.mentor_rewrite')}</p>
                                    <p className="font-medium text-text">{s.rewrite}</p>
                                    {s.jd_keywords?.length > 0 && (
                                        <ul className="mt-2 flex flex-wrap gap-1.5">
                                            {s.jd_keywords.map(k => <li key={k} className="rounded border border-border px-1.5 py-0.5 text-xs text-text-muted">{k}</li>)}
                                        </ul>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ol>
                </div>
            )}
        </Panel>
    );
}
