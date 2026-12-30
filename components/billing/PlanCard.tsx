'use client';

import { Check, Loader2 } from 'lucide-react';
import { cn } from '@/utils/utils';
import { useTranslation } from '@/store/useLanguageStore';

interface PlanCardProps {
    plan: any;
    isCurrentPlan: boolean;
    isProcessing: boolean;
    onSubscribe: (plan: any) => void;
    customButtonText?: string;
    isDowngrade?: boolean;
}

export default function PlanCard({ plan, isCurrentPlan, isProcessing, onSubscribe, customButtonText, isDowngrade }: PlanCardProps) {
    const { t, language } = useTranslation();
    const locale = language === 'EN' ? 'en-US' : 'vi-VN';
    const tierLevel = plan.tier_level || 0;
    const isTopup = plan.plan_type ? plan.plan_type === 'topup' : plan.billing_cycle_days === 0 && plan.current_price > 0;

    // One plan is recommended (tier 2); the others stay quiet so the choice is easy to read.
    const isRecommended = tierLevel === 2 && !isCurrentPlan && !isDowngrade;
    const badge = isCurrentPlan ? t('billing.plan_card.current_badge') : isDowngrade ? null : plan.badge;

    return (
        <div className={cn(
            'flex h-full flex-col rounded-2xl border bg-surface p-6',
            isDowngrade ? 'border-border opacity-60' : isCurrentPlan || isRecommended ? 'border-primary-600 shadow-md dark:border-primary-400' : 'card-hover border-border'
        )}>
            <div className="mb-4">
                <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-bold text-text">{plan.name}</h3>
                    {badge && <span className={cn('shrink-0 rounded px-2 py-0.5 text-xs font-semibold', isCurrentPlan || isRecommended ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200' : 'bg-surface-sunken text-text-muted')}>{badge}</span>}
                </div>
                {plan.description && <p className="mt-1 text-sm leading-relaxed text-text-muted">{plan.description}</p>}
            </div>

            {/* Price Box */}
            <div className="mb-5 min-h-20 flex flex-col justify-end border-b border-slate-100 dark:border-slate-800/80 pb-5">
                {plan.original_price > plan.current_price && (
                    <p className="text-sm text-slate-500 dark:text-slate-400 line-through mb-1 font-medium">
                        {plan.original_price.toLocaleString(locale)} {t('billing.currency')}
                    </p>
                )}
                <div className="flex items-baseline gap-1">
                    <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-none tracking-tight">
                        {plan.current_price === 0 ? t('billing.plan_card.free') : plan.current_price.toLocaleString(locale)}
                    </span>
                    {plan.current_price > 0 && (
                        <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">{t('billing.currency')}</span>
                    )}
                </div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-2">
                    {isTopup ? t('billing.plan_card.topup_cycle') : plan.billing_cycle_days === 0 ? t('billing.plan_card.forever') : plan.billing_cycle_days === 365 ? t('billing.plan_card.yearly') : t('billing.plan_card.monthly')}
                </p>
            </div>

            {/* Feature List */}
            <ul className="space-y-3 mb-6 flex-1">
                {plan.display_features?.map((feat: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300 font-medium">
                        <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-primary-600 dark:text-primary-400" strokeWidth={3} />
                        <span className="leading-relaxed">{feat}</span>
                    </li>
                ))}
            </ul>

            {/* Subscribe Action Button */}
            <button
                onClick={() => onSubscribe(plan)}
                disabled={isCurrentPlan || isProcessing}
                className={cn(
                    'flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors disabled:cursor-not-allowed',
                    isCurrentPlan || isDowngrade ? 'bg-surface-sunken text-text-muted' : isRecommended ? 'bg-button-primary-bg text-button-primary-text hover:bg-button-primary-hover' : 'border border-border-hover text-text hover:border-primary-600 hover:text-primary-600 dark:hover:text-primary-400'
                )}
            >
                {isCurrentPlan ? t('billing.plan_card.in_use') : isProcessing ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> {t('billing.plan_card.processing')}</>
                ) : isDowngrade ? (
                    t('billing.plan_card.cannot_downgrade')
                ) : customButtonText || t('billing.plan_card.choose')}
            </button>
        </div>
    );
}