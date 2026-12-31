'use client';

import Panel from '@/components/ui/Panel';
import { useTranslation } from '@/store/useLanguageStore';
import { currentLocale } from '@/lib/i18n-label';
import { RowListSkeleton } from '@/components/ui/Skeletons';
import LoadError from '@/components/ui/LoadError';

interface BillingLedgerProps {
    transactions: any[];
    isLoading: boolean;
    /** Set when the list could not be loaded. */
    onRetry?: () => void;
    /** Company ledger: who spent the credits. */
    showUser?: boolean;
}

// Action codes with a label in locales/*/billing.json (billing.ledger.actions.<code>)
const ACTION_KEYS = new Set([
    'AI_CV_SCORING', 'AI_INTERVIEW_GEN', 'AI_JD_PARSING', 'AI_COVER_LETTER', 'AI_CANDIDATE_MATCH',
    'INITIAL_GRANT', 'FREE_PLAN_CREDITS', 'ADMIN_ADJUST', 'REFUND', 'REFUND_AI_FAILURE',
    'APPLICANT_AI_CV_REVIEW', 'REFUND_APPLICANT_AI_CV_REVIEW', 'ORDER_REFUND',
    'REVERSE_MATCHING', 'REFUND_REVERSE_MATCHING', 'HR_PARSE_CV',
]);

const PLAN_BASE_NAMES: Record<string, string> = {
    hr_enterprise: 'HR Enterprise', hr_pro: 'HR Pro', hr_growth: 'HR Growth',
    app_vip: 'App VIP', app_pro: 'App Pro', app_plus: 'App Plus',
};
const FIXED_PLAN_NAMES: Record<string, string> = { hr_free: 'HR Starter', app_free: 'App Basic' };

type Translate = ReturnType<typeof useTranslation>['t'];

const formatPlanName = (code: string, t: Translate) => {
    const planCode = code.toLowerCase();
    if (planCode.startsWith('hr_custom_')) return t('billing.ledger.custom');
    if (FIXED_PLAN_NAMES[planCode]) return FIXED_PLAN_NAMES[planCode];
    const topup = planCode.match(/^(?:hr|app)_topup_(\d+)$/);
    if (topup) return t('billing.ledger.topup', { count: Number(topup[1]).toLocaleString(currentLocale()) });
    const period = planCode.match(/^(.*)_(monthly|yearly)$/);
    if (period && PLAN_BASE_NAMES[period[1]]) {
        const name = PLAN_BASE_NAMES[period[1]];
        return period[2] === 'yearly' ? t('billing.ledger.yearly', { name }) : name;
    }
    return planCode;
};

const formatAction = (actionType: string, t: Translate) => {
    if (!actionType) return t('billing.ledger.actions.default');
    if (ACTION_KEYS.has(actionType)) return t(`billing.ledger.actions.${actionType}`);
    if (actionType.startsWith('PURCHASE_')) {
        return t('billing.ledger.purchase', { plan: formatPlanName(actionType.replace('PURCHASE_', ''), t) });
    }
    if (actionType.startsWith('PERIOD_')) {
        return t('billing.ledger.period', { plan: formatPlanName(actionType.replace('PERIOD_', ''), t) });
    }
    if (actionType.startsWith('UPGRADE_')) {
        return t('billing.ledger.upgrade', { plan: formatPlanName(actionType.replace('UPGRADE_', ''), t) });
    }
    if (actionType.startsWith('ADMIN_GRANT_')) {
        return t('billing.ledger.admin_grant', { reason: actionType.replace('ADMIN_GRANT_', '') });
    }
    if (actionType.startsWith('REFUND_')) {
        return t('billing.ledger.refund', { reason: actionType.replace('REFUND_', '') });
    }
    return actionType;
};

export default function BillingLedger({ transactions, isLoading, onRetry, showUser = false }: BillingLedgerProps) {
    const { t } = useTranslation();
    const locale = currentLocale();
    const heads = ['col_time', 'col_action', ...(showUser ? ['user'] : []), 'col_change', 'col_balance'];
    const cell = 'px-5 py-3';
    return (
        <Panel title={t('billing.ledger.title')} hint={t('billing.ledger.subtitle')} flush>
            {isLoading ? <RowListSkeleton bare items={4} />
                : onRetry ? <LoadError compact onRetry={onRetry} />
                : !transactions.length ? <p className="px-5 py-8 text-center text-sm text-text-muted">{t('billing.ledger.empty')}</p> : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-xl text-left text-sm text-text">
                            <thead className="bg-surface-sunken text-xs text-text-muted">
                                <tr>{heads.map(k => <th key={k} scope="col" className={`${cell} font-semibold ${k === 'col_change' || k === 'col_balance' ? 'text-right' : ''}`}>{t(k === 'user' ? 'contact.billing.user' : `billing.ledger.${k}`)}</th>)}</tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {transactions.map((tx: any) => {
                                    // credit_cost < 0 hoặc delta > 0 là cộng credit
                                    const isAddition = tx.credit_cost < 0 || tx.delta > 0;
                                    const amount = Math.abs(tx.delta ?? tx.credit_cost ?? 0).toLocaleString(locale);
                                    return (
                                        <tr key={tx.id || tx._id}>
                                            <td className={`${cell} whitespace-nowrap text-text-muted`}>{new Date(tx.created_at).toLocaleString(locale)}</td>
                                            <td className={cell}>{formatAction(tx.action_type || tx.reason || '', t)}</td>
                                            {showUser && <td className={`${cell} text-text-muted`}>{tx.actor_name || t('contact.billing.system')}</td>}
                                            <td className={`${cell} whitespace-nowrap text-right font-semibold tabular-nums ${isAddition ? 'text-success-700 dark:text-success-400' : ''}`}>{isAddition ? '+' : '-'}{amount}</td>
                                            <td className={`${cell} text-right tabular-nums`}>{(tx.balance_after || 0).toLocaleString(locale)}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
        </Panel>
    );
}
