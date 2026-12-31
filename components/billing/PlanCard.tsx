'use client';

import { Check, Loader2 } from 'lucide-react';
import { cn } from '@/utils/utils';
import { useTranslation } from '@/store/useLanguageStore';
import { currentLocale } from '@/lib/i18n-label';

/** What the button does for this buyer: see planState in PlanPicker. */
export interface PlanState {
    action: 'choose' | 'upgrade' | 'renew' | 'later' | 'none';
    label: string;
    isCurrent?: boolean;
}

export default function PlanCard({ plan, state, isProcessing, onSubscribe }: {
    plan: any;
    state: PlanState;
    isProcessing: boolean;
    onSubscribe: (plan: any) => void;
}) {
    const { t } = useTranslation();
    const locale = currentLocale();
    const isTopup = plan.plan_type ? plan.plan_type === 'topup' : plan.billing_cycle_days === 0 && plan.current_price > 0;

    // One plan is recommended (tier 2); the others stay quiet so the choice is easy to read.
    const isRecommended = plan.tier_level === 2 && (state.action === 'choose' || state.action === 'upgrade');
    const badge = state.isCurrent ? t('billing.plan_card.current_badge') : state.action === 'later' || state.action === 'none' ? null : plan.badge;
    const cycle = isTopup ? 'topup_cycle' : plan.billing_cycle_days === 0 ? 'forever' : plan.billing_cycle_days === 365 ? 'yearly' : 'monthly';

    return (
        <div className={cn(
            'flex h-full flex-col rounded-xl border bg-surface p-6',
            state.isCurrent || isRecommended ? 'border-primary-600 dark:border-primary-400' : 'border-border'
        )}>
            <div className="mb-4">
                <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-bold text-text">{plan.name}</h3>
                    {badge && <span className={cn('shrink-0 rounded px-2 py-0.5 text-xs font-semibold', state.isCurrent || isRecommended ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200' : 'bg-surface-sunken text-text-muted')}>{badge}</span>}
                </div>
                {plan.description && <p className="mt-1 text-sm leading-relaxed text-text-muted">{plan.description}</p>}
            </div>

            <div className="mb-5 flex min-h-20 flex-col justify-end border-b border-border pb-5">
                {plan.original_price > plan.current_price && <p className="mb-1 text-sm text-text-muted line-through">{plan.original_price.toLocaleString(locale)} ₫</p>}
                <p className="text-2xl font-bold leading-none tracking-tight text-text sm:text-3xl">
                    {plan.current_price ? <>{plan.current_price.toLocaleString(locale)} <span className="text-base font-semibold text-text-muted">₫</span></> : t('billing.plan_card.free')}
                </p>
                <p className="mt-2 text-xs text-text-muted">{t(`billing.plan_card.${cycle}`)}</p>
            </div>

            <ul className="mb-6 flex-1 space-y-3">
                {plan.display_features?.map((feature: string) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm leading-relaxed text-text">
                        <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-primary-600 dark:text-primary-400" strokeWidth={3} />
                        <span>{feature}</span>
                    </li>
                ))}
            </ul>

            <button
                type="button"
                onClick={() => onSubscribe(plan)}
                disabled={state.action === 'none' || isProcessing}
                className={cn(
                    'flex min-h-11 w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed',
                    state.action === 'none' ? 'bg-surface-sunken text-text-muted'
                        : isRecommended ? 'bg-button-primary-bg text-button-primary-text hover:bg-button-primary-hover'
                            : 'border border-border-hover text-text hover:border-primary-600 hover:text-primary-600 dark:hover:border-primary-400 dark:hover:text-primary-400'
                )}
            >
                {isProcessing ? <><Loader2 className="h-4 w-4 animate-spin" /> {t('billing.plan_card.processing')}</> : state.label}
            </button>
        </div>
    );
}
