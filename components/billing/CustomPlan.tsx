'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Panel from '@/components/ui/Panel';
import Dialog, { btnPrimary, btnSecondary, btnSmall, inputClass, labelClass } from '@/components/ui/Dialog';
import OnQueryParam from '@/components/shared/OnQueryParam';
import { money } from '@/components/billing/PlanChangeDialog';
import { subscriptionService, type QuoteNeeds, type QuoteRequest } from '@/features/subscription/subscription.service';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';
import { formatCurrency, formatDate } from '@/utils/format';

export const CYCLES = [30, 90, 180, 365];
export const NEED_LIMITS = { jobs: [1, 1000], cvs: [1, 100000], credits: [0, 1000000] } as const;
type NumberField = keyof typeof NEED_LIMITS;

/** Numbers and cycle of a plan: the same fields for the company that asks and the admin who answers. */
export function NeedFields({ form, onChange }: { form: Record<NumberField | 'cycle_days', string>; onChange: (key: NumberField | 'cycle_days', value: string) => void }) {
    const { t } = useTranslation();
    return (
        <div className="grid gap-4 sm:grid-cols-2">
            {(Object.keys(NEED_LIMITS) as NumberField[]).map(key => (
                <div key={key}>
                    <label htmlFor={`need-${key}`} className={labelClass}>{t(`billing.custom.${key}`)}</label>
                    <input id={`need-${key}`} type="number" inputMode="numeric" min={NEED_LIMITS[key][0]} max={NEED_LIMITS[key][1]} value={form[key]} onChange={e => onChange(key, e.target.value)} className={inputClass} />
                </div>
            ))}
            <div>
                <label htmlFor="need-cycle" className={labelClass}>{t('billing.custom.cycle')}</label>
                <select id="need-cycle" value={form.cycle_days} onChange={e => onChange('cycle_days', e.target.value)} className={inputClass}>
                    {CYCLES.map(days => <option key={days} value={days}>{t('billing.custom.days', { count: days })}</option>)}
                </select>
            </div>
        </div>
    );
}

/** The first field out of range, or null. */
export const badNeed = (form: Record<NumberField, string>): NumberField | null =>
    (Object.keys(NEED_LIMITS) as NumberField[]).find(key => !/^\d+$/.test(form[key]) || +form[key] < NEED_LIMITS[key][0] || +form[key] > NEED_LIMITS[key][1]) || null;

export const toNeeds = (form: Record<NumberField | 'cycle_days' | 'note', string>): QuoteNeeds =>
    ({ jobs: +form.jobs, cvs: +form.cvs, credits: +form.credits, cycle_days: +form.cycle_days, note: form.note.trim() });

export function useNeedText() {
    const { t } = useTranslation();
    return (needs: Omit<QuoteNeeds, 'note'>) => t('billing.custom.needs', {
        jobs: formatCurrency(needs.jobs), cvs: formatCurrency(needs.cvs), credits: formatCurrency(needs.credits), days: needs.cycle_days });
}

function RequestDialog({ start, onClose }: { start?: QuoteNeeds; onClose: () => void }) {
    const { t } = useTranslation();
    const client = useQueryClient();
    const [form, setForm] = useState({
        jobs: String(start?.jobs ?? ''), cvs: String(start?.cvs ?? ''), credits: String(start?.credits ?? '0'), cycle_days: String(start?.cycle_days ?? 30), note: start?.note ?? '' });
    const [isSaving, setIsSaving] = useState(false);

    const send = async (e: React.FormEvent) => {
        e.preventDefault();
        const bad = badNeed(form);
        if (bad) return void toast.error(t('billing.custom.out_of_range', { field: t(`billing.custom.${bad}`), min: formatCurrency(NEED_LIMITS[bad][0]), max: formatCurrency(NEED_LIMITS[bad][1]) }));
        setIsSaving(true);
        try {
            const res = await subscriptionService.requestQuote(toNeeds(form));
            toast.success(t('billing.custom.sent', undefined, res.message));
            client.invalidateQueries({ queryKey: ['plan-quotes'] });
            onClose();
        } catch (error) {
            toast.error(apiError(error, t('billing.custom.error')));
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog
            title={t('billing.custom.ask')}
            subtitle={t('billing.custom.ask_hint')}
            onClose={isSaving ? undefined : onClose}
            footer={<>
                <button type="button" onClick={onClose} disabled={isSaving} className={btnSecondary}>{t('contact.common.cancel')}</button>
                <button type="submit" form="quote-request" disabled={isSaving} className={btnPrimary}>{isSaving && <Loader2 className="h-4 w-4 animate-spin" />}{t('billing.custom.send')}</button>
            </>}
        >
            <form id="quote-request" noValidate onSubmit={send} className="space-y-4">
                <NeedFields form={form} onChange={(key, value) => setForm(prev => ({ ...prev, [key]: value }))} />
                <div>
                    <label htmlFor="quote-note" className={labelClass}>{t('billing.custom.note')}</label>
                    <textarea id="quote-note" rows={3} maxLength={1000} value={form.note} onChange={e => setForm(prev => ({ ...prev, note: e.target.value }))} className={inputClass} />
                </div>
            </form>
        </Dialog>
    );
}

/** HR Owner: ask for a plan of the company's own, see the offers and accept one. */
export default function CustomPlan({ currentPlanCode, processing, onSubscribe }: {
    currentPlanCode?: string;
    processing: string | null;
    onSubscribe: (plan: { plan_code: string; current_price: number }) => void;
}) {
    const { t } = useTranslation();
    const needText = useNeedText();
    const [asking, setAsking] = useState(false);
    const { data } = useQuery({ queryKey: ['plan-quotes'], queryFn: subscriptionService.getQuoteRequests });
    const requests = data?.data || [];
    const open = requests.find(r => r.status === 'new');

    return (
        <Panel
            title={t('billing.custom.title')}
            hint={t('billing.custom.hint')}
            flush={requests.length > 0}
            action={<button type="button" onClick={() => setAsking(true)} className={btnSmall}>{t(open ? 'billing.custom.edit' : 'billing.custom.ask')}</button>}
        >
            <OnQueryParam name="quote" onValue={() => setAsking(true)} />
            {requests.length > 0 && (
                <ul className="divide-y divide-border">
                    {requests.map(r => {
                        const inUse = r.offer?.plan_code === currentPlanCode;
                        const canPay = r.offer && (r.status === 'offered' || (r.status === 'accepted' && inUse));
                        return (
                            <li key={r.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="min-w-0 text-sm">
                                    <p className="font-semibold text-text">
                                        {r.offer ? `${r.offer.name}: ${money(r.offer.current_price)}` : t('billing.custom.request_of', { date: formatDate(r.created_at) })}
                                    </p>
                                    <p className="mt-0.5 text-text-muted">{needText(r.offer
                                        ? { jobs: r.offer.features.max_active_jobs, cvs: r.offer.features.max_cv_parses_per_month, credits: r.offer.features.monthly_ai_credits, cycle_days: r.offer.billing_cycle_days }
                                        : r.needs)}</p>
                                    {r.note && <p className="wrap-break-word mt-1 text-text">{t('billing.custom.answer', { note: r.note })}</p>}
                                </div>
                                <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                                    <span className="text-xs font-semibold text-text-muted">{inUse && r.status === 'accepted' ? t('billing.plan_card.in_use') : t(`billing.custom.status.${r.status}`, { date: r.offer ? formatDate(r.offer.valid_until) : '' })}</span>
                                    {canPay && r.offer && (
                                        <button type="button" disabled={processing !== null} onClick={() => onSubscribe(r.offer!)} className={r.status === 'offered' ? btnPrimary : btnSmall}>
                                            {processing === r.offer.plan_code && <Loader2 className="h-4 w-4 animate-spin" />}
                                            {r.status === 'offered' ? t('billing.custom.accept') : t('billing.plan_card.renew', { days: r.offer.billing_cycle_days })}
                                        </button>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
            {asking && <RequestDialog start={open?.needs} onClose={() => setAsking(false)} />}
        </Panel>
    );
}
