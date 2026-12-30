'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnPrimary, btnSecondary, inputClass, labelClass } from '@/components/ui/Dialog';
import TemplatePicker from '@/components/contact/TemplatePicker';
import type { Offer, OfferInput } from '@/features/contact/contact.service';
import { useWorkspace } from '@/features/workspace/useWorkspace';
import { useTranslation } from '@/store/useLanguageStore';
import { formatCurrency, parseCurrency } from '@/utils/format';

/** 'YYYY-MM-DD' in the browser's time zone, for a date input. */
const day = (value?: string | null) => {
    if (!value) return '';
    const d = new Date(value);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** The offer HR sends; the applicant accepts or declines it on "My applications". */
export default function OfferModal({ candidateName, jobTitle, hasAccount, hasEmail, current, returnedReason, onClose, onConfirm }: {
    candidateName: string;
    jobTitle?: string;
    hasAccount: boolean;
    hasEmail: boolean;
    current?: Offer | null;
    /** The Owner returned this offer: what has to change. */
    returnedReason?: string | null;
    onClose: () => void;
    onConfirm: (offer: OfferInput, sendEmail: boolean) => Promise<void>;
}) {
    const { t } = useTranslation();
    const { needsApproval } = useWorkspace();
    const [salary, setSalary] = useState(current?.offered_salary ? formatCurrency(current.offered_salary) : '');
    const [startDate, setStartDate] = useState(day(current?.start_date));
    const [respondBy, setRespondBy] = useState(day(current?.respond_by));
    const [note, setNote] = useState(current?.note || '');
    const [sendEmail, setSendEmail] = useState(hasEmail);
    const [isSaving, setIsSaving] = useState(false);

    const submit = async () => {
        const amount = parseCurrency(salary);
        if (!amount) return toast.error(t('contact.offer.salary_required'));
        // A date without a zone is read as Vietnam time by the server.
        const deadline = respondBy ? `${respondBy}T23:59:00` : null;
        if (deadline && new Date(deadline).getTime() < Date.now()) return toast.error(t('contact.offer.deadline_past'));
        setIsSaving(true);
        try {
            await onConfirm({ offered_salary: amount, currency: 'VND', start_date: startDate ? `${startDate}T00:00:00` : null, respond_by: deadline, note: note.trim() || null }, sendEmail);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog title={t(current ? 'contact.offer.edit_title' : 'contact.offer.title')} subtitle={candidateName} onClose={onClose} footer={
            <>
                <button type="button" onClick={onClose} className={btnSecondary}>{t('contact.common.cancel')}</button>
                <button type="button" onClick={submit} disabled={isSaving} className={btnPrimary}>{isSaving && <Loader2 className="h-4 w-4 animate-spin" />} {t(needsApproval ? 'contact.approval.ask' : 'contact.offer.send')}</button>
            </>
        }>
            <div className="space-y-4">
                {returnedReason && <p className="wrap-break-word rounded-lg border border-warning-500 px-3 py-2 text-sm">{t('contact.approval.returned', { reason: returnedReason })}</p>}
                {current?.response && (
                    <p className="rounded-lg border border-border bg-surface-hover px-3 py-2 text-sm">
                        {t(`contact.offer.answer_${current.response}`)}{current.response_note ? `: ${current.response_note}` : ''}
                    </p>
                )}
                <div>
                    <label htmlFor="offer-salary" className={labelClass}>{t('contact.offer.salary')}</label>
                    <input id="offer-salary" inputMode="numeric" value={salary} onChange={e => setSalary(e.target.value ? formatCurrency(parseCurrency(e.target.value)) : '')} placeholder="20.000.000" className={inputClass} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="offer-start" className={labelClass}>{t('contact.offer.start_date')}</label>
                        <input id="offer-start" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className={inputClass} />
                    </div>
                    <div>
                        <label htmlFor="offer-deadline" className={labelClass}>{t('contact.offer.respond_by')}</label>
                        <input id="offer-deadline" type="date" value={respondBy} onChange={e => setRespondBy(e.target.value)} className={inputClass} />
                    </div>
                </div>
                <div>
                    <label htmlFor="offer-note" className={labelClass}>{t('contact.offer.note')}</label>
                    <TemplatePicker kind="offered" value={note} onChange={setNote} maxLength={2000} candidateName={candidateName} jobTitle={jobTitle} />
                    <textarea id="offer-note" rows={4} maxLength={2000} value={note} onChange={e => setNote(e.target.value)} placeholder={t('contact.offer.note_placeholder')} className={`${inputClass} resize-none`} />
                </div>
                {hasEmail && (
                    <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" className="h-4 w-4 accent-primary-600" checked={sendEmail} onChange={e => setSendEmail(e.target.checked)} /> {t('contact.common.send_email')}
                    </label>
                )}
                {needsApproval && <p className="text-sm">{t('contact.approval.member_hint')}</p>}
                <p className="text-xs text-text-muted">{t(hasAccount ? 'contact.offer.hint' : 'contact.offer.hint_no_account')}</p>
            </div>
        </Dialog>
    );
}
