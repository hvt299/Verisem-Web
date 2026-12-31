'use client';

import { AlertTriangle } from 'lucide-react';
import Panel from '@/components/ui/Panel';
import { Skeleton } from '@/components/ui/Skeleton';
import { useTranslation } from '@/store/useLanguageStore';
import { getPenaltyReasons, getScoreTheme, hasRiskWarning } from '@/utils/score';

const RING = 2 * Math.PI * 20;

interface ScoreReportProps {
    result: any;
    fraudAnalysis: any;
    semanticPartial: boolean;
    jobLabel: string;
    cvLabel: string;
}

/** Result of a self-score: the total and its four parts, what is missing, then what is already there. */
export default function ScoreReport({ result, fraudAnalysis, semanticPartial, jobLabel, cvLabel }: ScoreReportProps) {
    const { t } = useTranslation();
    const score = result.total_score || 0;
    const theme = getScoreTheme(score);
    const breakdown = result.score_breakdown || {};
    const cvInfo = { fraud_analysis: fraudAnalysis };
    // Red is for a CV that looks tampered with; lacking a required skill is not that.
    const suspicious = !!fraudAnalysis?.detected || fraudAnalysis?.reasons?.length > 0;
    const points = breakdown.penalty_score || 0;
    const skills: any[] = result.skill_details || [];
    const missing = skills.filter(s => !s.matched).sort((a, b) => Number(!!b.is_knockout) - Number(!!a.is_knockout));
    const matched = skills.filter(s => s.matched);
    const required = (s: any) => s.is_knockout && <span className="shrink-0 rounded border border-warning-500 px-1.5 py-0.5 text-[11px] font-semibold text-text">{t('applicant.self_score.required')}</span>;

    return (
        <div className="space-y-6">
            <Panel title={t('applicant.self_score.report_title')} hint={`${jobLabel} · ${cvLabel}`}>
                <div className="grid items-center gap-8 pt-2 md:grid-cols-[auto_1fr] md:gap-12">
                    <div className="relative mx-auto h-40 w-40">
                        <svg className="h-full w-full -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
                            <circle cx="24" cy="24" r="20" className="stroke-surface-sunken" strokeWidth="4" fill="none" />
                            <circle cx="24" cy="24" r="20" className={`stroke-current ${score < 50 ? 'text-text-subtle' : theme.ring}`} strokeWidth="4" fill="none" strokeDasharray={RING} strokeDashoffset={RING * (1 - Math.min(score, 100) / 100)} strokeLinecap="round" />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-4xl font-bold tabular-nums text-text">{score.toFixed(0)}</span>
                            <span className="mt-1 text-xs font-semibold text-text-muted">{theme.label}</span>
                        </div>
                    </div>
                    <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
                        <Part label={t('applicant.self_score.row_skills')} score={breakdown.skills_score} />
                        <Part label={t('applicant.self_score.row_semantic')} score={breakdown.nlp_score} note={semanticPartial ? t('applicant.self_score.semantic_partial') : undefined} />
                        <Part label={t('applicant.self_score.row_experience')} score={breakdown.experience_score} />
                        <Part label={t('applicant.self_score.row_education')} score={breakdown.education_score} />
                    </dl>
                </div>

                {hasRiskWarning(cvInfo, breakdown) && (
                    <div className={`mt-6 flex items-start gap-3 rounded-lg border p-4 ${suspicious ? 'border-error-200 bg-error-50 dark:border-error-500/30 dark:bg-error-500/10' : 'border-border bg-surface-sunken'}`}>
                        <AlertTriangle className={`mt-0.5 h-5 w-5 shrink-0 ${suspicious ? 'text-error-600 dark:text-error-400' : 'text-warning-600 dark:text-warning-400'}`} aria-hidden="true" />
                        <div className="text-sm">
                            <p className={`font-semibold ${suspicious ? 'text-error-700 dark:text-error-300' : 'text-text'}`}>
                                {[suspicious && t('applicant.self_score.risk_warning'), points > 0 && t('applicant.self_score.penalty', { points })].filter(Boolean).join('. ')}
                            </p>
                            <p className="mt-1 leading-6 text-text">{getPenaltyReasons(cvInfo, breakdown, result) || t('applicant.self_score.risk_default')}</p>
                        </div>
                    </div>
                )}
            </Panel>

            {skills.length === 0 ? (
                <Panel title={t('applicant.self_score.jd_compare')}><p className="text-sm text-text-muted">{t('applicant.self_score.no_skills')}</p></Panel>
            ) : (
                <div className="grid gap-6 lg:grid-cols-2">
                    <Panel flush title={t('applicant.self_score.missing_title', { count: missing.length })} hint={t('applicant.self_score.missing_hint')}>
                        {missing.length ? (
                            <ul className="divide-y divide-border">
                                {missing.map(s => (
                                    <li key={s.skill} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                                        <span className="wrap-break-word min-w-0 font-medium text-text">{s.skill}</span>{required(s)}
                                    </li>
                                ))}
                            </ul>
                        ) : <p className="px-5 py-4 text-sm text-text-muted">{t('applicant.self_score.missing_none')}</p>}
                    </Panel>
                    <Panel flush title={t('applicant.self_score.matched_title', { count: matched.length })} hint={t('applicant.self_score.matched_hint')}>
                        {matched.length ? (
                            <ul className="divide-y divide-border">
                                {matched.map(s => (
                                    <li key={s.skill} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                                        <span className="flex min-w-0 items-center gap-2"><mark className="vs-mark wrap-break-word min-w-0 font-medium">{s.skill}</mark>{required(s)}</span>
                                        <span className="shrink-0 text-right text-xs tabular-nums text-text-muted">
                                            {[s.years_experience > 0 && t('applicant.self_score.years', { years: s.years_experience }), s.confidence > 0 && t('applicant.self_score.confidence_value', { value: Math.round(s.confidence * 100) })].filter(Boolean).join(' · ')}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        ) : <p className="px-5 py-4 text-sm text-text-muted">{t('applicant.self_score.matched_none')}</p>}
                    </Panel>
                </div>
            )}
        </div>
    );
}

function Part({ label, score, note }: { label: string; score?: number; note?: string }) {
    const value = score || 0;
    return (
        <div>
            <div className="flex items-baseline justify-between gap-3">
                <dt className="text-sm text-text-muted">{label}</dt>
                <dd className="text-sm font-semibold tabular-nums text-text">{value.toFixed(0)}</dd>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded bg-surface-sunken" aria-hidden="true">
                <div className="h-full animate-grow rounded bg-primary-600 dark:bg-primary-400" style={{ width: `${Math.min(value, 100)}%` }} />
            </div>
            {note && <p className="mt-2 text-xs leading-5 text-warning-700 dark:text-warning-400">{note}</p>}
        </div>
    );
}

/** The report while it is being made, in the same shape. */
export function ScoreSkeleton({ compact }: { compact?: boolean }) {
    const { t } = useTranslation();
    return (
        <div role="status" className="space-y-6">
            <div className="rounded-xl border border-border bg-surface p-5">
                <p className="text-sm font-medium text-text-muted">{t('applicant.self_score.scanning_title')}</p>
                <div className={`mt-6 grid items-center gap-8 ${compact ? 'sm:grid-cols-[auto_1fr]' : 'md:grid-cols-[auto_1fr] md:gap-12'}`} aria-hidden="true">
                    <Skeleton className="mx-auto h-40 w-40 rounded-full!" />
                    <div className={`grid gap-x-10 gap-y-6 ${compact ? '' : 'sm:grid-cols-2'}`}>{[0, 1, 2, 3].map(i => <div key={i} className="space-y-2.5"><Skeleton className="h-4 w-2/3" /><Skeleton className="h-1.5" /></div>)}</div>
                </div>
            </div>
            {!compact && (
                <div className="grid gap-6 lg:grid-cols-2" aria-hidden="true">
                    {[0, 1].map(i => <div key={i} className="space-y-4 rounded-xl border border-border bg-surface p-5"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-9" /><Skeleton className="h-9" /><Skeleton className="h-9" /></div>)}
                </div>
            )}
        </div>
    );
}
