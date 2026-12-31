'use client';

import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnPrimary, btnSecondary, inputClass, labelClass } from '@/components/ui/Dialog';
import { Refundable, RefundScope, refundService } from '@/features/billing/refund.service';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';
import { formatCurrency } from '@/utils/format';

export default function RefundRequestDialog({ order, scheduled, onClose }: {
    order: { order_code: string; refundable: Refundable };
    /** The plan is paid but has not started: asking for the money back cancels it. */
    scheduled?: boolean;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const client = useQueryClient();
    const scopes = (['extra', 'plan'] as RefundScope[]).filter(s => order.refundable[s] > 0);
    const [scope, setScope] = useState<RefundScope>(scopes[0]);
    const [form, setForm] = useState({ reason: '', bank: '', number: '', holder: '' });
    const [isSaving, setIsSaving] = useState(false);

    const send = async () => {
        const number = form.number.replace(/[\s.-]/g, '');
        if (form.reason.trim().length < 5) return toast.error(t('billing.refund.reason_required'));
        if (!form.bank.trim() || !form.holder.trim() || !/^[0-9A-Za-z]{4,30}$/.test(number)) return toast.error(t('billing.refund.bank_required'));
        setIsSaving(true);
        try {
            const res = await refundService.request(order.order_code, { scope, reason: form.reason.trim(), bank: { bank: form.bank.trim(), number, holder: form.holder.trim() } });
            toast.success(res.message);
            for (const key of ['orders', 'my-subscription']) client.invalidateQueries({ queryKey: [key] });
            onClose();
        } catch (e) {
            toast.error(apiError(e, t('billing.refund.error')));
        } finally {
            setIsSaving(false);
        }
    };
    const field = (key: 'bank' | 'number' | 'holder', max: number) => (
        <div>
            <label htmlFor={`refund-${key}`} className={labelClass}>{t(`billing.refund.${key}`)}</label>
            <input id={`refund-${key}`} value={form[key]} maxLength={max} onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))} className={inputClass} />
        </div>
    );

    return (
        <Dialog
            title={t(scheduled ? 'billing.scheduled.cancel' : 'billing.refund.title')}
            subtitle={<span className="font-mono">{order.order_code}</span>}
            onClose={isSaving ? undefined : onClose}
            footer={<>
                <button type="button" onClick={onClose} disabled={isSaving} className={btnSecondary}>{t('contact.common.cancel')}</button>
                <button type="button" onClick={send} disabled={isSaving} className={btnPrimary}>{isSaving && <Loader2 className="h-4 w-4 animate-spin" />} {t('billing.refund.send')}</button>
            </>}
        >
            <div className="space-y-4 text-sm">
                <fieldset className="space-y-2">
                    <legend className={labelClass}>{t('billing.refund.what')}</legend>
                    {scopes.map(s => (
                        <label key={s} className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3">
                            <input type="radio" name="scope" checked={scope === s} onChange={() => setScope(s)} className="mt-0.5 h-4 w-4 shrink-0 accent-primary-600" />
                            <span>
                                <span className="block font-semibold">{t(`billing.refund.scope_${s}`, { amount: `${formatCurrency(order.refundable[s])} ₫` })}</span>
                                <span className="block text-text-muted">{t(s === 'extra' ? 'billing.refund.extra_hint' : scheduled ? 'billing.refund.scheduled_hint' : order.refundable.full ? 'billing.refund.full_hint' : 'billing.refund.part_hint')}</span>
                            </span>
                        </label>
                    ))}
                </fieldset>
                <div>
                    <label htmlFor="refund-reason" className={labelClass}>{t('billing.refund.reason')}</label>
                    <textarea id="refund-reason" rows={2} maxLength={500} value={form.reason} onChange={e => setForm(prev => ({ ...prev, reason: e.target.value }))} className={inputClass} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">{field('bank', 80)}{field('number', 40)}</div>
                {field('holder', 80)}
                <p className="text-text-muted">{t('billing.refund.privacy')}</p>
            </div>
        </Dialog>
    );
}
