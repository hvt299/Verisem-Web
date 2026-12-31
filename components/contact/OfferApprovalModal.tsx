'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnPrimary, btnSecondary, inputClass, labelClass } from '@/components/ui/Dialog';
import { contactService, OfferRequest } from '@/features/contact/contact.service';
import { useTranslation } from '@/store/useLanguageStore';
import { currentLocale } from '@/lib/i18n-label';
import { apiError } from '@/utils/download';
import { formatCurrency } from '@/utils/format';

/** The Owner reads the offer a member prepared, then sends it, returns it, or corrects it. */
export default function OfferApprovalModal({ applicationId, candidateName, request, onClose, onDone, onEdit }: {
    applicationId: string;
    candidateName: string;
    request: OfferRequest;
    onClose: () => void;
    onDone: (approved: boolean, reason: string | null) => void;
    onEdit: () => void;
}) {
    const { t } = useTranslation();
    const [reason, setReason] = useState('');
    const [busy, setBusy] = useState<'approve' | 'return' | null>(null);
    const { offer } = request;
    const date = (value?: string | null) => value ? new Date(value).toLocaleDateString(currentLocale()) : t('contact.approval.not_set');

    const decide = async (approve: boolean) => {
        if (!approve && !reason.trim()) return toast.error(t('contact.approval.reason_required'));
        setBusy(approve ? 'approve' : 'return');
        try {
            const res = await contactService.decideOffer(applicationId, approve, approve ? undefined : reason.trim());
            toast.success(res.message);
            onDone(approve, approve ? null : reason.trim());
        } catch (e) {
            toast.error(apiError(e, t('contact.approval.error')));
            setBusy(null);
        }
    };

    const facts: [string, string][] = [
        [t('contact.offer.salary'), `${formatCurrency(offer.offered_salary)} ${offer.currency || 'VND'}`],
        [t('contact.offer.start_date'), date(offer.start_date)],
        [t('contact.offer.respond_by'), date(offer.respond_by)],
        [t('contact.offer.note'), offer.note || t('contact.approval.not_set')],
        [t('contact.approval.email'), t(request.send_email ? 'contact.questions.yes' : 'contact.questions.no')],
    ];

    return (
        <Dialog title={t('contact.approval.title')} subtitle={`${candidateName}. ${t('contact.approval.from', { name: request.requested_by || '' })}`} onClose={onClose} footer={
            <>
                <button type="button" onClick={onEdit} disabled={!!busy} className={btnSecondary}>{t('contact.approval.edit')}</button>
                <button type="button" onClick={() => decide(false)} disabled={!!busy} className={btnSecondary}>{busy === 'return' && <Loader2 className="h-4 w-4 animate-spin" />} {t('contact.approval.return')}</button>
                <button type="button" onClick={() => decide(true)} disabled={!!busy} className={btnPrimary}>{busy === 'approve' && <Loader2 className="h-4 w-4 animate-spin" />} {t('contact.approval.approve')}</button>
            </>
        }>
            <dl className="space-y-3 text-sm">
                {facts.map(([label, value]) => (
                    <div key={label}>
                        <dt className="text-text-muted">{label}</dt>
                        <dd className="wrap-break-word whitespace-pre-line font-medium">{value}</dd>
                    </div>
                ))}
            </dl>
            <div className="mt-5 border-t border-border pt-4">
                <label htmlFor="return-reason" className={labelClass}>{t('contact.approval.reason')}</label>
                <textarea id="return-reason" rows={2} maxLength={500} value={reason} onChange={e => setReason(e.target.value)} placeholder={t('contact.approval.reason_placeholder')} className={`${inputClass} resize-none`} />
            </div>
        </Dialog>
    );
}
