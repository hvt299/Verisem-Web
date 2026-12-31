'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnPrimary, btnSecondary, btnSmall, inputClass, labelClass } from '@/components/ui/Dialog';
import EmptyState from '@/components/ui/EmptyState';
import { NeedFields, badNeed, toNeeds, useNeedText, NEED_LIMITS } from '@/components/billing/CustomPlan';
import { money } from '@/components/billing/PlanChangeDialog';
import { subscriptionService, type QuoteRequest } from '@/features/subscription/subscription.service';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';
import { formatCurrency, formatDate } from '@/utils/format';

const isoDay = (offset: number) => new Date(Date.now() + offset * 86400000).toLocaleDateString('en-CA');

function AnswerDialog({ row, onClose, onDone }: { row: QuoteRequest; onClose: () => void; onDone: () => void }) {
    const { t } = useTranslation();
    const needText = useNeedText();
    const [mode, setMode] = useState<'offer' | 'decline'>('offer');
    const [form, setForm] = useState({
        jobs: String(row.needs.jobs), cvs: String(row.needs.cvs), credits: String(row.needs.credits), cycle_days: String(row.needs.cycle_days),
        name: row.offer?.name || t('billing.admin_quotes.default_name'), price: String(row.offer?.current_price ?? ''),
        valid_until: row.offer && row.status === 'offered' ? row.offer.valid_until.slice(0, 10) : isoDay(14), note: '',
    });
    const set = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));
    const save = useMutation({
        mutationFn: () => mode === 'decline'
            ? subscriptionService.adminDeclineQuote(row.id, form.note.trim())
            : subscriptionService.adminOffer(row.id, { ...toNeeds(form), name: form.name.trim(), price: +form.price, valid_until: form.valid_until }),
        onSuccess: res => { toast.success(res.message); onDone(); },
        onError: error => { toast.error(apiError(error, t('billing.custom.error'))); },
    });
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (mode === 'decline') return form.note.trim().length < 5 ? void toast.error(t('billing.admin_quotes.reason_required')) : save.mutate();
        const bad = badNeed(form);
        if (bad) return void toast.error(t('billing.custom.out_of_range', { field: t(`billing.custom.${bad}`), min: formatCurrency(NEED_LIMITS[bad][0]), max: formatCurrency(NEED_LIMITS[bad][1]) }));
        if (form.name.trim().length < 3 || !(+form.price >= 10000) || !form.valid_until) return void toast.error(t('billing.admin_quotes.required'));
        save.mutate();
    };
    const field = (key: 'name' | 'price' | 'valid_until', props: React.InputHTMLAttributes<HTMLInputElement>) => (
        <div>
            <label htmlFor={`offer-${key}`} className={labelClass}>{t(`billing.admin_quotes.${key}`)}</label>
            <input id={`offer-${key}`} value={form[key]} onChange={e => set(key, e.target.value)} className={inputClass} {...props} />
        </div>
    );
    return (
        <Dialog
            title={row.company_name || ''}
            subtitle={<>{needText(row.needs)}. {t('billing.admin_quotes.on_plan', { plan: row.current_plan || '' })}</>}
            onClose={save.isPending ? undefined : onClose}
            footer={<>
                <button type="button" onClick={onClose} disabled={save.isPending} className={btnSecondary}>{t('contact.common.cancel')}</button>
                <button type="submit" form="quote-answer" disabled={save.isPending} className={btnPrimary}>{save.isPending && <Loader2 className="h-4 w-4 animate-spin" />}{t(`billing.admin_quotes.send_${mode}`)}</button>
            </>}
        >
            {row.needs.note && <p className="wrap-break-word mb-4 rounded-lg bg-surface-sunken p-3 text-sm text-text">{row.needs.note}</p>}
            <form id="quote-answer" noValidate onSubmit={submit} className="space-y-4">
                <fieldset className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                    <legend className="sr-only">{t('billing.admin_quotes.answer')}</legend>
                    {(['offer', 'decline'] as const).map(m => (
                        <label key={m} className="flex cursor-pointer items-center gap-2 font-semibold text-text">
                            <input type="radio" name="answer" checked={mode === m} onChange={() => setMode(m)} className="h-4 w-4 accent-primary-600" /> {t(`billing.admin_quotes.${m}`)}
                        </label>
                    ))}
                </fieldset>
                {mode === 'offer' && <>
                    {field('name', { maxLength: 80 })}
                    <NeedFields form={form} onChange={set} />
                    <div className="grid gap-4 sm:grid-cols-2">
                        {field('price', { type: 'number', inputMode: 'numeric', min: 10000 })}
                        {field('valid_until', { type: 'date', min: isoDay(0) })}
                    </div>
                </>}
                <div>
                    <label htmlFor="offer-note" className={labelClass}>{t(mode === 'offer' ? 'billing.admin_quotes.note' : 'billing.admin_quotes.reason')}</label>
                    <textarea id="offer-note" rows={3} maxLength={500} value={form.note} onChange={e => set('note', e.target.value)} className={inputClass} />
                </div>
            </form>
        </Dialog>
    );
}

/** Companies asking for a plan of their own. */
export default function AdminQuotes({ onAnswered }: { onAnswered: () => void }) {
    const { t } = useTranslation();
    const client = useQueryClient();
    const needText = useNeedText();
    const [answering, setAnswering] = useState<QuoteRequest | null>(null);
    const { data, isLoading, isError } = useQuery({ queryKey: ['admin-plan-quotes'], queryFn: subscriptionService.adminQuotes });
    const rows = data?.data || [];
    const cell = 'px-4 py-3 align-top';

    if (isLoading) return <div role="status" className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-primary-600 dark:text-primary-400" /></div>;
    if (isError) return <p role="alert" className="py-10 text-center text-sm text-text">{t('billing.admin_quotes.load_error')}</p>;
    if (!rows.length) return <EmptyState art="inbox" title={t('billing.admin_quotes.empty')} description={t('billing.admin_quotes.empty_hint')} />;
    return (
        <div className="overflow-x-auto rounded-xl border border-border bg-surface">
            <table className="w-full min-w-3xl text-left text-sm text-text">
                <thead className="bg-surface-sunken text-xs text-text-muted">
                    <tr>{['company', 'needs', 'offer_col', 'status', 'action'].map(k => <th key={k} scope="col" className="px-4 py-3 font-semibold">{t(`billing.admin_quotes.${k}`)}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-border">
                    {rows.map(r => (
                        <tr key={r.id}>
                            <td className={cell}><span className="font-semibold">{r.company_name}</span><span className="block text-xs text-text-muted">{r.current_plan}, {formatDate(r.created_at)}</span></td>
                            <td className={`${cell} max-w-72`}>{needText(r.needs)}{r.needs.note && <span className="mt-1 line-clamp-2 block text-xs text-text-muted">{r.needs.note}</span>}</td>
                            <td className={cell}>{r.offer ? <><span className="font-semibold tabular-nums">{money(r.offer.current_price)}</span><span className="block text-xs text-text-muted">{t('billing.custom.days', { count: r.offer.billing_cycle_days })}</span></> : '-'}</td>
                            <td className={cell}>{t(`billing.custom.status.${r.status}`, { date: r.offer ? formatDate(r.offer.valid_until) : '' })}</td>
                            <td className={cell}>{(r.status === 'new' || r.status === 'offered' || r.status === 'expired') && <button type="button" onClick={() => setAnswering(r)} className={`${btnSmall} whitespace-nowrap`}>{t(r.offer ? 'billing.admin_quotes.change' : 'billing.admin_quotes.answer')}</button>}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {answering && <AnswerDialog row={answering} onClose={() => setAnswering(null)} onDone={() => { setAnswering(null); client.invalidateQueries({ queryKey: ['admin-plan-quotes'] }); onAnswered(); }} />}
        </div>
    );
}
