'use client';

import { useState } from 'react';
import RefundRequestDialog from '@/components/billing/RefundRequestDialog';
import { money } from '@/components/billing/PlanChangeDialog';
import Panel from '@/components/ui/Panel';
import { btnSmall } from '@/components/ui/Dialog';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { currentLocale } from '@/lib/i18n-label';
import { UserRole } from '@/types';
import { RowListSkeleton } from '@/components/ui/Skeletons';
import LoadError from '@/components/ui/LoadError';

const STATUS_STYLE: Record<string, string> = {
    paid: 'bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-400',
    pending: 'bg-warning-50 text-warning-700 dark:bg-warning-500/10 dark:text-warning-400',
    refunded: 'border border-border text-text',
    expired: 'bg-surface-sunken text-text-muted',
    cancelled: 'bg-surface-sunken text-text-muted',
};
const HELD = ['underpaid', 'plan_changed'];

export default function OrderHistory({ orders, isLoading, onRetry, scheduledCode }: {
    orders: any[];
    isLoading: boolean;
    /** Set when the list could not be loaded. */
    onRetry?: () => void;
    /** Order of the plan that has not started yet. */
    scheduledCode?: string;
}) {
    const { t } = useTranslation();
    const isMember = useAuthStore(s => s.user?.role) === UserRole.HR_MEMBER;
    const [refunding, setRefunding] = useState<any>(null);
    const cell = 'px-5 py-3 align-top';
    return (
        <Panel title={t('billing.orders.title')} flush>
            {isLoading ? <RowListSkeleton bare items={4} />
                : onRetry ? <LoadError compact onRetry={onRetry} />
                : !orders.length ? <p className="px-5 py-8 text-center text-sm text-text-muted">{t('billing.orders.empty')}</p> : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-2xl text-left text-sm text-text">
                            <thead className="bg-surface-sunken text-xs text-text-muted">
                                <tr>{['time', 'code', 'plan', 'amount', 'status'].map(k => <th key={k} scope="col" className={`px-5 py-3 font-semibold ${k === 'amount' ? 'text-right' : ''}`}>{t(`billing.orders.col_${k}`)}</th>)}</tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {orders.map(order => (
                                    <tr key={order.order_code}>
                                        <td className={`${cell} whitespace-nowrap text-text-muted`}>{new Date(order.created_at).toLocaleString(currentLocale())}</td>
                                        <td className={`${cell} font-mono`}>{order.order_code}</td>
                                        <td className={cell}>
                                            <span className="font-semibold">{order.plan_name || order.plan_code}</span>
                                            {order.plan_type === 'topup' && <span className="ml-2 text-xs text-text-muted">{t('billing.orders.topup')}</span>}
                                            {order.order_code === scheduledCode && <span className="block text-xs text-text-muted">{t('billing.scheduled.waiting')}</span>}
                                        </td>
                                        <td className={`${cell} whitespace-nowrap text-right font-semibold tabular-nums`}>
                                            {money(order.amount || 0)}
                                            {order.credit > 0 && <span className="block text-xs font-normal text-text-muted">{t('billing.orders.credited', { price: money(order.price), credit: money(order.credit) })}</span>}
                                        </td>
                                        <td className={cell}>
                                            <span className={`inline-block whitespace-nowrap rounded px-2 py-0.5 text-xs font-semibold ${STATUS_STYLE[order.status] || STATUS_STYLE.pending}`}>
                                                {t(HELD.includes(order.payment_issue) && order.status !== 'refunded' ? `billing.orders.${order.payment_issue}` : `billing.orders.status.${order.status in STATUS_STYLE ? order.status : 'pending'}`)}
                                            </span>
                                            {!!order.refunded_amount && <p className="mt-1.5 text-xs text-text-muted">{t('billing.refund.paid_back', { amount: money(order.refunded_amount) })}</p>}
                                            {order.refund_request?.status === 'pending' && <p className="mt-1.5 text-xs">{t('billing.refund.pending')}</p>}
                                            {order.refund_request?.status === 'declined' && <p className="wrap-break-word mt-1.5 max-w-52 text-xs">{t('billing.refund.declined', { reason: order.refund_request.note || '' })}</p>}
                                            {!isMember && order.refund_request?.status !== 'pending' && (order.refundable?.plan > 0 || order.refundable?.extra > 0) && (
                                                <div className="mt-2"><button type="button" onClick={() => setRefunding(order)} className={`${btnSmall} whitespace-nowrap`}>{t('billing.refund.title')}</button></div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            {refunding && <RefundRequestDialog order={refunding} scheduled={refunding.order_code === scheduledCode} onClose={() => setRefunding(null)} />}
        </Panel>
    );
}
