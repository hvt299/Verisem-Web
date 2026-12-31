'use client';

import { useState } from 'react';
import { Info } from 'lucide-react';
import { btnSmall } from '@/components/ui/Dialog';
import PlanCard, { type PlanState } from '@/components/billing/PlanCard';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';
import { formatDate } from '@/utils/format';

export type PlanCycle = 'monthly' | 'yearly' | 'topup';

const CYCLES: PlanCycle[] = ['monthly', 'yearly', 'topup'];

export function CycleTabs({ value, onChange }: { value: PlanCycle; onChange: (value: PlanCycle) => void }) {
    const { t } = useTranslation();
    return (
        <div role="group" aria-label={t('billing.picker.cycle')} className="inline-flex max-w-full overflow-x-auto rounded-lg border border-border bg-surface p-1">
            {CYCLES.map(cycle => (
                <button
                    key={cycle}
                    type="button"
                    aria-pressed={value === cycle}
                    onClick={() => onChange(cycle)}
                    className={cn('flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold transition-colors sm:px-4',
                        value === cycle ? 'bg-primary-50 text-primary-700 dark:bg-primary-950 dark:text-primary-300' : 'text-text-muted hover:text-text')}
                >
                    {t(`billing.applicant.${cycle}`)}
                    {cycle === 'yearly' && <span className="hidden rounded bg-success-50 px-1.5 py-0.5 text-xs text-success-700 sm:inline dark:bg-success-500/10 dark:text-success-400">{t('billing.applicant.save_20')}</span>}
                </button>
            ))}
        </div>
    );
}

/** `mine`: the plan this buyer is on, from /my-plan; undefined for a visitor. */
export function PlanGrid({ plans, cycle, onCycle, mine, processing, onSubscribe, chooseLabel }: {
    plans: any[];
    cycle: PlanCycle;
    onCycle: (value: PlanCycle) => void;
    mine?: any;
    processing: string | null;
    onSubscribe: (plan: any) => void;
    chooseLabel: string;
}) {
    const { t } = useTranslation();
    const shown = plans.filter(plan => {
        if (plan.plan_type === 'topup' || cycle === 'topup') return plan.plan_type === 'topup' && cycle === 'topup';
        return plan.current_price === 0 || plan.billing_cycle_days === (cycle === 'monthly' ? 30 : 365);
    });

    const state = (plan: any): PlanState => {
        if (plan.plan_type === 'topup' || !mine) return { action: 'choose', label: chooseLabel };
        const tier = mine.tier_level || 0, date = formatDate(mine.period_end);
        const isCurrent = mine.current_plan_code === plan.plan_code;
        if (isCurrent) return plan.current_price && mine.period_end
            ? { action: 'renew', label: t('billing.plan_card.renew', { days: plan.billing_cycle_days }), isCurrent }
            : { action: 'none', label: t('billing.plan_card.in_use'), isCurrent };
        if (mine.scheduled?.plan_code === plan.plan_code) return { action: 'none', label: t('billing.plan_card.scheduled', { date }) };
        if (!tier) return { action: 'choose', label: chooseLabel };
        if ((plan.tier_level || 0) > tier) return { action: 'upgrade', label: t('billing.plan_card.upgrade') };
        if (!mine.period_end) return { action: 'none', label: t('billing.plan_card.no_end') };
        if (!plan.current_price) return { action: 'none', label: t(mine.scheduled ? 'billing.plan_card.free_later' : 'billing.plan_card.free_after', { date }) };
        if (plan.tier_level === tier) return { action: 'renew', label: t('billing.plan_card.renew', { days: plan.billing_cycle_days }) };
        return { action: 'later', label: t('billing.plan_card.switch_from', { date }) };
    };

    // A candidate can buy credits on any plan, but only spend them from the first plan with the AI Mentor.
    const mentorPlan = plans.filter(p => p.target_audience === 'applicant' && p.features?.can_use_ai_cv_review && p.billing_cycle_days === 30).sort((a, b) => a.tier_level - b.tier_level)[0];
    const showNote = cycle === 'topup' && mentorPlan && !mine?.features?.can_use_ai_cv_review;

    return (
        <div className="space-y-5">
            {showNote && (
                <div role="note" className="flex flex-col gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-sm text-text sm:flex-row sm:items-center sm:justify-between">
                    <p className="flex max-w-prose items-start gap-2.5 leading-relaxed"><Info className="mt-1 h-4 w-4 shrink-0 text-primary-600 dark:text-primary-400" aria-hidden="true" /> {t('billing.topup_note.text', { plan: mentorPlan.name })}</p>
                    <button type="button" onClick={() => onCycle('monthly')} className={cn(btnSmall, 'shrink-0 justify-center')}>{t('billing.topup_note.see', { plan: mentorPlan.name })}</button>
                </div>
            )}
            <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-4">
                {shown.map(plan => <PlanCard key={plan.plan_code} plan={plan} state={state(plan)} isProcessing={processing === plan.plan_code} onSubscribe={onSubscribe} />)}
            </div>
        </div>
    );
}

export function PlanPicker(props: Omit<Parameters<typeof PlanGrid>[0], 'cycle' | 'onCycle'>) {
    const { t } = useTranslation();
    const [cycle, setCycle] = useState<PlanCycle>('monthly');
    return (
        <section aria-labelledby="plan-picker" className="space-y-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                    <h2 id="plan-picker" className="text-lg font-bold tracking-tight text-text">{t('billing.applicant.choose_title')}</h2>
                    <p className="mt-0.5 text-sm text-text-muted">{t('billing.picker.hint')}</p>
                </div>
                <CycleTabs value={cycle} onChange={setCycle} />
            </div>
            <PlanGrid {...props} cycle={cycle} onCycle={setCycle} />
        </section>
    );
}
