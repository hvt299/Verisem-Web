'use client';

import { ScanSearch, Loader2, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useTranslation } from '@/store/useLanguageStore';
import { currentLocale } from '@/lib/i18n-label';

interface BillingLedgerProps {
    transactions: any[];
    isLoading: boolean;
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

const formatPlanName = (planCode: string, t: Translate) => {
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

export default function BillingLedger({ transactions, isLoading, showUser = false }: BillingLedgerProps) {
    const columns = showUser ? 5 : 4;
    const { t, language } = useTranslation();
    const locale = language === 'EN' ? 'en-US' : 'vi-VN';
    return (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <ScanSearch className="w-5 h-5 text-amber-500 dark:text-amber-400" /> {t('billing.ledger.title')}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
                        {t('billing.ledger.subtitle')}
                    </p>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500 dark:text-slate-400 font-semibold">
                        <tr>
                            <th className="p-4 pl-6">{t('billing.ledger.col_time')}</th>
                            <th className="p-4">{t('billing.ledger.col_action')}</th>
                            {showUser && <th className="p-4">{t('contact.billing.user')}</th>}
                            <th className="p-4 text-center">{t('billing.ledger.col_change')}</th>
                            <th className="p-4 text-center pr-6">{t('billing.ledger.col_balance')}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {isLoading ? (
                            <tr><td colSpan={columns} className="p-8 text-center text-slate-500 dark:text-slate-400"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></td></tr>
                        ) : transactions.length > 0 ? (
                            transactions.map((tx: any) => {
                                // credit_cost < 0 hoặc delta > 0 là cộng credit
                                const isAddition = (tx.credit_cost !== undefined && tx.credit_cost < 0) || (tx.delta !== undefined && tx.delta > 0);
                                const amount = tx.delta !== undefined ? Math.abs(tx.delta) : Math.abs(tx.credit_cost || 0);
                                const displayCost = isAddition ? `+${amount.toLocaleString(locale)}` : `-${amount.toLocaleString(locale)}`;
                                const action = tx.action_type || tx.reason || '';

                                return (
                                    <tr key={tx.id || tx._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors">
                                        <td className="p-4 pl-6 text-sm text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">
                                            {new Date(tx.created_at).toLocaleString(locale)}
                                        </td>
                                        <td className="p-4 text-sm font-semibold text-slate-800 dark:text-white">
                                            <div className="flex items-center gap-2">
                                                {isAddition ? (
                                                    <span className="p-1 rounded-md bg-success-50 text-success-600 dark:text-success-400 dark:bg-success-500/10">
                                                        <ArrowDownRight className="w-3.5 h-3.5" />
                                                    </span>
                                                ) : (
                                                    <span className="p-1 rounded-md bg-amber-50 text-amber-600 dark:text-amber-400 dark:bg-amber-500/10">
                                                        <ArrowUpRight className="w-3.5 h-3.5" />
                                                    </span>
                                                )}
                                                <span>{formatAction(action, t)}</span>
                                            </div>
                                        </td>
                                        {showUser && <td className="p-4 text-sm text-slate-600 dark:text-slate-300">{tx.actor_name || t('contact.billing.system')}</td>}
                                        <td className="p-4 text-center">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold ${
                                                isAddition 
                                                    ? 'bg-success-50 text-success-600 dark:text-success-400 dark:bg-success-500/10 border border-success-200 dark:border-success-800/30' 
                                                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                            }`}>
                                                {displayCost} Credit
                                            </span>
                                        </td>
                                        <td className="p-4 text-center pr-6 font-bold text-slate-700 dark:text-slate-200">
                                            {(tx.balance_after || 0).toLocaleString(locale)}
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr><td colSpan={columns} className="p-8 text-center text-slate-500 dark:text-slate-400 font-medium">{t('billing.ledger.empty')}</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
