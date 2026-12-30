'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnPrimary, btnSecondary, inputClass, labelClass } from '@/components/ui/Dialog';
import { Refundable, RefundRequest, RefundScope, refundService } from '@/features/billing/refund.service';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';
import { formatCurrency, parseCurrency } from '@/utils/format';

export interface RefundOrder {
    order_code: string; status: string; amount: number; paid_amount?: number | null; extra_amount?: number; refunded_amount?: number;
    refundable?: Refundable | null; refund_request?: RefundRequest | null;
}

/** Records a refund the admin has already sent by bank transfer, or declines the customer's request. */
export default function RefundOrderDialog({ order, onClose, onDone }: { order: RefundOrder; onClose: () => void; onDone: () => void }) {
    const { t } = useTranslation();
    const asked = order.refund_request?.status === 'pending' ? order.refund_request : null;
    const suggested = (s: RefundScope) => order.refundable?.[s] || 0;
    const [scope, setScope] = useState<RefundScope>(asked?.scope || (order.status !== 'paid' || suggested('extra') ? 'extra' : 'plan'));
    const [amount, setAmount] = useState(suggested(scope));
    const [note, setNote] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const left = (order.paid_amount || 0) + (order.extra_amount || 0) - (order.refunded_amount || 0);
    const money = (v: number) => `${formatCurrency(v)} ₫`;

    const send = async (call: () => Promise<{ message: string }>) => {
        setIsSaving(true);
        try {
            toast.success((await call()).message);
            onDone();
        } catch (e) {
            toast.error(apiError(e, t('contact.orders.refund_error')));
            setIsSaving(false);
        }
    };
    const pay = () => amount <= 0 || amount > left ? toast.error(t('contact.orders.refund_amount_error', { max: money(left) }))
        : send(() => refundService.refund(order.order_code, { scope, amount, note: note.trim() }));
    const decline = () => note.trim().length < 5 ? toast.error(t('contact.orders.refund_note_required')) : send(() => refundService.decline(order.order_code, note.trim()));

    return (
        <Dialog
            title={t('contact.orders.refund')}
            subtitle={<span className="font-mono">{order.order_code}</span>}
            onClose={isSaving ? undefined : onClose}
            footer={<>
                {asked && <button type="button" onClick={decline} disabled={isSaving} className={btnSecondary}>{t('contact.orders.refund_decline')}</button>}
                <button type="button" onClick={pay} disabled={isSaving} className={btnPrimary}>{isSaving && <Loader2 className="h-4 w-4 animate-spin" />} {t('contact.orders.refund_done')}</button>
            </>}
        >
            <div className="space-y-4 text-sm">
                {asked && (
                    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-lg border border-border p-3">
                        {([['refund_reason', asked.reason], ['refund_bank', asked.bank?.bank], ['refund_number', asked.bank?.number], ['refund_holder', asked.bank?.holder]] as const).map(([key, value]) => (
                            <div key={key} className="contents">
                                <dt className="text-text-muted">{t(`contact.orders.${key}`)}</dt>
                                <dd className={`wrap-break-word min-w-0 ${key === 'refund_number' ? 'font-mono' : ''}`}>{value}</dd>
                            </div>
                        ))}
                    </dl>
                )}
                <p className="text-text-muted">{t('contact.orders.refund_hint')}</p>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="refund-scope" className={labelClass}>{t('contact.orders.refund_scope')}</label>
                        <select id="refund-scope" value={scope} onChange={e => { const s = e.target.value as RefundScope; setScope(s); setAmount(suggested(s)); }} className={inputClass}>
                            <option value="extra">{t('contact.orders.refund_extra')}</option>
                            {order.status === 'paid' && <option value="plan">{t('contact.orders.refund_plan')}</option>}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="refund-amount" className={labelClass}>{t('contact.orders.refund_amount')}</label>
                        <input id="refund-amount" inputMode="numeric" value={amount ? formatCurrency(amount) : ''} onChange={e => setAmount(parseCurrency(e.target.value))} className={`${inputClass} tabular-nums`} />
                        <p className="mt-1 text-xs text-text-muted">{t('contact.orders.refund_suggested', { amount: money(suggested(scope)), max: money(left) })}</p>
                    </div>
                </div>
                <div>
                    <label htmlFor="refund-note" className={labelClass}>{t('contact.orders.refund_note')}</label>
                    <input id="refund-note" value={note} maxLength={500} onChange={e => setNote(e.target.value)} placeholder={t('contact.orders.refund_note_hint')} className={inputClass} />
                </div>
            </div>
        </Dialog>
    );
}
