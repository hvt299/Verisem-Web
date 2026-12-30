'use client';

import { Receipt, Loader2 } from 'lucide-react';
import { useTranslation } from '@/store/useLanguageStore';
import { currentLocale } from '@/lib/i18n-label';
import { useState } from 'react';
import RefundRequestDialog from '@/components/billing/RefundRequestDialog';
import { btnSmall } from '@/components/ui/Dialog';
import { useAuthStore } from '@/store/useAuthStore';
import { UserRole } from '@/types';

interface OrderHistoryProps {
    orders: any[];
    isLoading: boolean;
}

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
    paid: { label: 'billing.orders.status.paid', className: 'bg-success-50 text-success-600 dark:text-success-400 dark:bg-success-500/10' },
    pending: { label: 'billing.orders.status.pending', className: 'bg-amber-50 text-amber-600 dark:text-amber-400 dark:bg-amber-500/10' },
    refunded: { label: 'billing.orders.status.refunded', className: 'border border-border text-text' },
    expired: { label: 'billing.orders.status.expired', className: 'bg-slate-100 text-slate-500 dark:text-slate-400 dark:bg-slate-800' },
    cancelled: { label: 'billing.orders.status.cancelled', className: 'bg-slate-100 text-slate-500 dark:text-slate-400 dark:bg-slate-800' },
};

export default function OrderHistory({ orders, isLoading }: OrderHistoryProps) {
    const { t, language } = useTranslation();
    const isMember = useAuthStore(s => s.user?.role) === UserRole.HR_MEMBER;
    const [refunding, setRefunding] = useState<any>(null);
    const locale = language === 'EN' ? 'en-US' : 'vi-VN';
    return (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                    <Receipt className="w-5 h-5 text-primary-500 dark:text-primary-400" /> {t('billing.orders.title')}
                </h3>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500 dark:text-slate-400 font-semibold">
                        <tr>
                            <th className="p-4 pl-6">{t('billing.orders.col_time')}</th>
                            <th className="p-4">{t('billing.orders.col_code')}</th>
                            <th className="p-4">{t('billing.orders.col_plan')}</th>
                            <th className="p-4 text-right">{t('billing.orders.col_amount')}</th>
                            <th className="p-4 text-center pr-6">{t('billing.orders.col_status')}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {isLoading ? (
                            <tr><td colSpan={5} className="p-8 text-center text-slate-500 dark:text-slate-400"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></td></tr>
                        ) : orders.length > 0 ? (
                            orders.map((order: any) => {
                                const status = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
                                return (
                                    <tr key={order.order_code} className="hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors">
                                        <td className="p-4 pl-6 text-sm text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">
                                            {new Date(order.created_at).toLocaleString(locale)}
                                        </td>
                                        <td className="p-4 text-sm font-mono font-semibold text-slate-800 dark:text-white">{order.order_code}</td>
                                        <td className="p-4 text-sm font-semibold text-slate-800 dark:text-white">
                                            {order.plan_name || order.plan_code}
                                            {order.plan_type === 'topup' && <span className="ml-2 text-xs font-medium text-slate-500 dark:text-slate-400">{t('billing.orders.topup')}</span>}
                                        </td>
                                        <td className="p-4 text-sm text-right font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                                            {(order.amount || 0).toLocaleString(currentLocale())} ₫
                                        </td>
                                        <td className="p-4 text-center pr-6">
                                            <span className={`px-2 py-1 rounded-md text-xs font-bold whitespace-nowrap ${status.className}`}>
                                                {order.payment_issue === 'underpaid' ? t('billing.orders.underpaid') : t(status.label)}
                                            </span>
                                            {!!order.refunded_amount && <p className="mt-1.5 text-xs text-text-muted">{t('billing.refund.paid_back', { amount: `${order.refunded_amount.toLocaleString(currentLocale())} ₫` })}</p>}
                                            {order.refund_request?.status === 'pending' && <p className="mt-1.5 text-xs text-text">{t('billing.refund.pending')}</p>}
                                            {order.refund_request?.status === 'declined' && <p className="wrap-break-word mx-auto mt-1.5 max-w-52 text-xs text-text">{t('billing.refund.declined', { reason: order.refund_request.note || '' })}</p>}
                                            {!isMember && order.refund_request?.status !== 'pending' && (order.refundable?.plan > 0 || order.refundable?.extra > 0) && (
                                                <div className="mt-2"><button type="button" onClick={() => setRefunding(order)} className={`${btnSmall} whitespace-nowrap`}>{t('billing.refund.title')}</button></div>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr><td colSpan={5} className="p-8 text-center text-slate-500 dark:text-slate-400 font-medium">{t('billing.orders.empty')}</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
            {refunding && <RefundRequestDialog order={refunding} onClose={() => setRefunding(null)} />}
        </div>
    );
}
