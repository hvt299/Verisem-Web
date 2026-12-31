'use client';

import { Loader2 } from 'lucide-react';
import Dialog, { btnPrimary, btnSecondary } from '@/components/ui/Dialog';
import type { PlanQuote } from '@/features/subscription/subscription.service';
import { useTranslation } from '@/store/useLanguageStore';
import { currentLocale } from '@/lib/i18n-label';
import { formatCurrency, formatSubscriptionDate } from '@/utils/format';

export const money = (value: number) => `${formatCurrency(value)} ₫`;

/** Price, amount taken off and amount to pay. Also shown next to the bank transfer. */
export function PriceLines({ quote }: { quote: Pick<PlanQuote, 'price' | 'credit' | 'payable' | 'current_plan' | 'days_left'> }) {
    const { t } = useTranslation();
    return (
        <dl className="text-sm">
            <div className="flex justify-between gap-4 py-2">
                <dt className="text-text-muted">{t('billing.change.price')}</dt>
                <dd className="tabular-nums text-text">{money(quote.price)}</dd>
            </div>
            {quote.credit > 0 && (
                <div className="flex justify-between gap-4 py-2">
                    <dt className="text-text-muted">{t('billing.change.credit', { plan: quote.current_plan || '', days: quote.days_left ?? 0 })}</dt>
                    <dd className="shrink-0 tabular-nums text-text">-{money(quote.credit)}</dd>
                </div>
            )}
            <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
                <dt className="font-semibold text-text">{t('billing.change.payable')}</dt>
                <dd className="text-xl font-bold tabular-nums text-text">{money(quote.payable)}</dd>
            </div>
        </dl>
    );
}

/** What buying the plan does while another one is running: seen before any order exists. */
export default function PlanChangeDialog({ quote, changed, busy, onClose, onAccept }: {
    quote: PlanQuote;
    /** The amount moved since the dialog was opened. */
    changed: boolean;
    busy: boolean;
    onClose: () => void;
    onAccept: () => void;
}) {
    const { t } = useTranslation();
    const date = (value: string | null) => value ? new Date(value).toLocaleDateString(currentLocale()) : formatSubscriptionDate();
    const params = { plan: quote.plan_name, current: quote.current_plan || '', start: date(quote.starts_at), end: date(quote.ends_at) };
    return (
        <Dialog
            title={t(`billing.change.${quote.kind}_title`, params)}
            onClose={busy ? undefined : onClose}
            footer={<>
                <button type="button" className={btnSecondary} onClick={onClose} disabled={busy}>{t('contact.common.cancel')}</button>
                <button type="button" className={btnPrimary} onClick={onAccept} disabled={busy}>
                    {busy && <Loader2 className="h-4 w-4 animate-spin" />}{t(quote.payable ? 'billing.change.pay' : 'billing.change.switch_now')}
                </button>
            </>}
        >
            {changed && <p role="status" className="mb-4 rounded-lg border border-border bg-surface-sunken p-3 text-sm font-semibold text-text">{t('billing.change.changed')}</p>}
            <p className="mb-4 text-sm leading-relaxed text-text-muted">{t(`billing.change.${quote.kind}_desc`, params)}</p>
            <dl className="mb-4 grid grid-cols-2 gap-4 rounded-lg border border-border p-4 text-sm">
                <div><dt className="text-text-muted">{t('billing.change.starts')}</dt><dd className="mt-0.5 font-semibold text-text">{quote.kind === 'upgrade' ? t('billing.change.at_once') : params.start}</dd></div>
                <div><dt className="text-text-muted">{t('billing.change.ends')}</dt><dd className="mt-0.5 font-semibold text-text">{params.end}</dd></div>
            </dl>
            <PriceLines quote={quote} />
            {quote.extra_days > 0 && <p className="mt-4 text-sm text-text-muted">{t('billing.change.extra', { amount: money(quote.unused - quote.credit), days: quote.extra_days })}</p>}
            {quote.next_plan && quote.kind !== 'scheduled' && <p className="mt-4 text-sm text-text-muted">{t('billing.change.next_plan', { plan: quote.next_plan })}</p>}
        </Dialog>
    );
}
