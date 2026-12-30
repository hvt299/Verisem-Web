'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { btnSmall, inputClass } from '@/components/ui/Dialog';
import apiClient from '@/lib/api-client';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';
import { formatCurrency, formatDateTimeShort } from '@/utils/format';

const PAGE_SIZE = 20;
const STATUSES = ['pending', 'paid', 'cancelled', 'expired'];

interface Order {
    order_code: string; status: string; amount: number; paid_amount?: number | null; plan_name?: string | null; plan_code?: string;
    payment_issue?: string | null; created_at: string; paid_at?: string | null; owner_type: string; owner_name?: string | null;
}
interface OrdersPage {
    total: number;
    summary: { all_time: { amount: number; count: number }; this_month: { amount: number; count: number }; needs_check: number };
    data: Order[];
}

/** Payment orders and revenue, read-only: money was only visible in the database before. */
export default function AdminOrdersPage() {
    const { t } = useTranslation();
    const [status, setStatus] = useState('');
    const [page, setPage] = useState(1);
    const [result, setResult] = useState<OrdersPage | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        apiClient.get('/admin/orders', { params: { status: status || undefined, page, page_size: PAGE_SIZE } })
            .then(res => { if (!cancelled) setResult(res.data); })
            .catch(e => { if (!cancelled) toast.error(apiError(e, t('contact.orders.load_error'))); })
            .finally(() => { if (!cancelled) setIsLoading(false); });
        return () => { cancelled = true; };
    }, [status, page, t]);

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

            <div className="max-w-xs">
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
                            <tr><td colSpan={7} className="py-10"><Loader2 className="mx-auto h-6 w-6 animate-spin text-primary-600" /></td></tr>
                        ) : !result?.data.length ? (
                            <tr><td colSpan={7} className="py-10 text-center text-text-muted">{t('contact.orders.empty')}</td></tr>
                        ) : result.data.map(o => (
                            <tr key={o.order_code}>
                                <td className={`${cell} font-mono`}>{o.order_code}</td>
                                <td className={cell}>{o.owner_name || '-'}<br /><span className="text-xs text-text-muted">{t(o.owner_type === 'company' ? 'contact.orders.company' : 'contact.orders.applicant')}</span></td>
                                <td className={cell}>{o.plan_name || o.plan_code}</td>
                                <td className={`${cell} whitespace-nowrap text-right tabular-nums`}>{money(o.paid_amount ?? o.amount)}</td>
                                <td className={cell}>
                                    {t(`contact.orders.${o.status}`)}
                                    {o.payment_issue && <span className="mt-1 flex items-start gap-1 text-xs"><AlertTriangle className="h-4 w-4 shrink-0 text-warning-600" /> {t(`contact.orders.issue.${o.payment_issue}`, undefined, o.payment_issue)}</span>}
                                </td>
                                <td className={cell}>{formatDateTimeShort(o.created_at)}</td>
                                <td className={cell}>{o.paid_at ? formatDateTimeShort(o.paid_at) : '-'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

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
