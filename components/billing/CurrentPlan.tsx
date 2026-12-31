'use client';

import { btnSmall } from '@/components/ui/Dialog';
import { useTranslation } from '@/store/useLanguageStore';
import { formatCurrency, formatDate } from '@/utils/format';

const CREDIT_SOURCES = new Set(['subscription', 'topup', 'admin', 'free', 'legacy']);

/** The plan in use, the one paid in advance, and the credits left. */
export default function CurrentPlan({ mine, title, onCancelScheduled }: {
    mine: any;
    title: string;
    /** Left out when the plan paid in advance cannot be cancelled here (HR Member, or a refund is being handled). */
    onCancelScheduled?: () => void;
}) {
    const { t } = useTranslation();
    const next = mine?.scheduled;
    return (
        <section className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-2">
            <div className="bg-surface p-6">
                <h2 className="text-sm text-text-muted">{title}</h2>
                <p className="mt-1 text-2xl font-bold text-text">{mine?.current_plan || t('billing.applicant.loading')}</p>
                {mine && <p className="mt-2 text-sm text-text-muted">{t('billing.applicant.valid_until')} <span className="font-semibold text-text">{mine.period_end ? formatDate(mine.period_end) : t('billing.applicant.forever')}</span></p>}
                {next && (
                    <div className="mt-4 border-t border-border pt-4 text-sm">
                        <p className="font-semibold text-text">{t('billing.scheduled.title', { plan: next.plan })}</p>
                        <p className="mt-0.5 text-text-muted">{next.starts_at ? t('billing.scheduled.dates', { start: formatDate(next.starts_at), end: next.ends_at ? formatDate(next.ends_at) : t('billing.applicant.forever') }) : t('billing.scheduled.held')}</p>
                        {onCancelScheduled && <button type="button" onClick={onCancelScheduled} className={`${btnSmall} mt-3`}>{t('billing.scheduled.cancel')}</button>}
                    </div>
                )}
            </div>
            <div className="bg-surface p-6">
                <h2 className="text-sm text-text-muted">{t('billing.applicant.credits_label')}</h2>
                <p className="mt-1 text-2xl font-bold tabular-nums text-text">{mine?.credits_remaining || 0}</p>
                <ul className="mt-2 space-y-1 text-sm text-text-muted">
                    {(mine?.credits?.breakdown || []).map((item: any) => (
                        <li key={item.grant_id}>
                            <span className="font-semibold tabular-nums text-text">{item.remaining}</span> {CREDIT_SOURCES.has(item.source) ? t(`billing.applicant.sources.${item.source}`) : item.source}
                            {', '}{item.expires_at ? t('billing.applicant.expires_on', { date: formatDate(item.expires_at) }) : t('billing.applicant.never_expires')}
                        </li>
                    ))}
                    {mine?.credits?.next && <li>{t('billing.applicant.next_credits', { amount: formatCurrency(mine.credits.next.amount), date: formatDate(mine.credits.next.at) })}</li>}
                </ul>
            </div>
        </section>
    );
}
