'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import RefundOrderDialog, { RefundOrder } from '@/components/admin/RefundOrderDialog';
import { btnSmall, inputClass } from '@/components/ui/Dialog';
import OnQueryParam from '@/components/shared/OnQueryParam';
import { useDebounce } from '@/hooks/useDebounce';
import apiClient from '@/lib/api-client';
import { useTranslation } from '@/store/useLanguageStore';
import { formatCurrency, formatDateTimeShort } from '@/utils/format';
import { TableRowsSkeleton } from '@/components/ui/Skeletons';
import LoadError from '@/components/ui/LoadError';
import { useLoadState } from '@/hooks/useLoadState';

const PAGE_SIZE = 20;
const STATUSES = ['pending', 'paid', 'cancelled', 'expired', 'refunded', 'refund_requested'];

interface Order extends RefundOrder {
    plan_name?: string | null; plan_code?: string;
    payment_issue?: string | null; created_at: string; paid_at?: string | null; owner_type: string; owner_name?: string | null;
}
interface OrdersPage {
    total: number;
    summary: { all_time: { amount: number; count: number }; this_month: { amount: number; count: number }; needs_check: number };
    data: Order[];
}

/** Payment orders, revenue and refunds (the money itself is sent back by bank transfer). */
export default function AdminOrdersPage() {
    const { t } = useTranslation();
    const [status, setStatus] = useState('');
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const code = useDebounce(search.trim(), 250);
    const [result, setResult] = useState<OrdersPage | null>(null);
    const { isLoading, setIsLoading, hasError, setHasError, attempt, retry } = useLoadState();
    const [refunding, setRefunding] = useState<Order | null>(null);
    const [version, setVersion] = useState(0); // reloads the list after a refund

    useEffect(() => {
        let cancelled = false;
        setHasError(false);
        apiClient.get('/admin/orders', { params: { status: status || undefined, q: code || undefined, page, page_size: PAGE_SIZE } })
            .then(res => { if (!cancelled) setResult(res.data); })
            .catch(() => { if (!cancelled) setHasError(true); })
            .finally(() => { if (!cancelled) setIsLoading(false); });
        return () => { cancelled = true; };
    }, [status, code, page, version, attempt, setHasError, setIsLoading]);

    const money = (value?: number | null) => `${formatCurrency(value || 0)} ₫`;
    const pages = Math.max(1, Math.ceil((result?.total || 0) / PAGE_SIZE));
    const go = (next: number) => { setIsLoading(true); setPage(next); };
    const stat = (label: string, value: string, note: string) => (
        <div className="rounded-lg border border-border bg-surface p-4">
            <dt className="text-sm text-text-muted">{label}</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums">{value}</dd>
            <dd className="mt-1 text-xs text-text-muted">{note}</dd>
        </div>
    );
    const cell = 'px-3 py-3 align-top';

    return (
        <div className="space-y-6 pb-8 text-text">
            <header>
                <h1 className="text-2xl font-semibold">{t('contact.orders.title')}</h1>
                <p className="mt-1 text-sm text-text-muted">{t('contact.orders.subtitle')}</p>
            </header>

            {result && (
                <dl className="grid gap-4 sm:grid-cols-3">
                    {stat(t('contact.orders.all_time'), money(result.summary.all_time.amount), t('contact.orders.count', { count: result.summary.all_time.count }))}
                    {stat(t('contact.orders.this_month'), money(result.summary.this_month.amount), t('contact.orders.count', { count: result.summary.this_month.count }))}
                    {stat(t('contact.orders.needs_check'), String(result.summary.needs_check), t('contact.orders.needs_check_hint'))}
                </dl>
            )}

            <OnQueryParam name="q" onValue={value => { setPage(1); setSearch(value); }} />
            <div className="grid max-w-2xl gap-3 sm:grid-cols-2">
                <input data-page-search type="search" value={search} onChange={e => { setPage(1); setSearch(e.target.value); }} aria-label={t('contact.orders.search')} placeholder={t('contact.orders.search')} className={inputClass} />
                <label htmlFor="order-status" className="sr-only">{t('contact.orders.filter')}</label>
                <select id="order-status" value={status} onChange={e => { setIsLoading(true); setPage(1); setStatus(e.target.value); }} className={inputClass}>
                    <option value="">{t('contact.orders.all')}</option>
                    {STATUSES.map(s => <option key={s} value={s}>{t(`contact.orders.${s}`)}</option>)}
                </select>
            </div>

            <div className="overflow-x-auto rounded-lg border border-border bg-surface">
                <table className="w-full min-w-200 text-left text-sm">
                    <thead className="border-b border-border text-text-muted">
                        <tr>
                            {['code', 'customer', 'item'].map(k => <th key={k} className="px-3 py-2 font-semibold">{t(`contact.orders.${k}`)}</th>)}
                            <th className="px-3 py-2 text-right font-semibold">{t('contact.orders.amount')}</th>
                            {['status', 'created', 'paid_at'].map(k => <th key={k} className="px-3 py-2 font-semibold">{t(`contact.orders.${k}`)}</th>)}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {isLoading ? (
                            <TableRowsSkeleton columns={7} />
                        ) : hasError ? (
                            <tr><td colSpan={7}><LoadError compact onRetry={retry} /></td></tr>
                        ) : !result?.data.length ? (
                            <tr><td colSpan={7} className="py-10 text-center text-text-muted">{t('contact.orders.empty')}</td></tr>
                        ) : result.data.map(o => (
                            <tr key={o.order_code}>
                                <td className={`${cell} font-mono`}>{o.order_code}</td>
                                <td className={cell}>{o.owner_name || '-'}<br /><span className="text-xs text-text-muted">{t(o.owner_type === 'company' ? 'contact.orders.company' : 'contact.orders.applicant')}</span></td>
                                <td className={cell}>{o.plan_name || o.plan_code}</td>
                                <td className={`${cell} whitespace-nowrap text-right tabular-nums`}>
                                    {money((o.paid_amount ?? o.amount) + (o.extra_amount || 0))}
                                    {!!o.refunded_amount && <span className="block text-xs text-text-muted">{t('contact.orders.refunded_amount', { amount: money(o.refunded_amount) })}</span>}
                                </td>
                                <td className={cell}>
                                    {t(`contact.orders.${o.status}`)}
                                    {o.payment_issue && <span className="mt-1 flex items-start gap-1 text-xs"><AlertTriangle className="h-4 w-4 shrink-0 text-warning-600 dark:text-warning-400" /> {t(`contact.orders.issue.${o.payment_issue}`, undefined, o.payment_issue)}</span>}
                                    {o.refund_request?.status === 'pending' && <span className="mt-1 block text-xs font-semibold">{t('contact.orders.refund_requested')}</span>}
                                    {!!o.paid_amount && (o.paid_amount + (o.extra_amount || 0)) > (o.refunded_amount || 0) && (o.status !== 'refunded' || !!o.payment_issue) && (
                                        <button type="button" onClick={() => setRefunding(o)} className={`${btnSmall} mt-2`}>{t('contact.orders.refund')}</button>
                                    )}
                                </td>
                                <td className={cell}>{formatDateTimeShort(o.created_at)}</td>
                                <td className={cell}>{o.paid_at ? formatDateTimeShort(o.paid_at) : '-'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {refunding && <RefundOrderDialog order={refunding} onClose={() => setRefunding(null)} onDone={() => { setRefunding(null); setIsLoading(true); setVersion(v => v + 1); }} />}

            {pages > 1 && (
                <div className="flex items-center justify-end gap-2 text-sm">
                    <button type="button" onClick={() => go(page - 1)} disabled={page === 1} aria-label={t('contact.orders.prev')} className={btnSmall}><ChevronLeft className="h-4 w-4" /></button>
                    <span>{t('contact.orders.page', { page, total: pages })}</span>
                    <button type="button" onClick={() => go(page + 1)} disabled={page >= pages} aria-label={t('contact.orders.next')} className={btnSmall}><ChevronRight className="h-4 w-4" /></button>
                </div>
            )}
        </div>
    );
}
