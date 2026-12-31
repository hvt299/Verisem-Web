'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnDanger, btnPrimary, btnSecondary, inputClass, labelClass } from '@/components/ui/Dialog';
import TemplatePicker from '@/components/contact/TemplatePicker';
import { useTranslation } from '@/store/useLanguageStore';

export interface ResultMessage {
    reason?: string;
    candidate_message?: string;
    send_email: boolean;
}

const QUICK_REASONS = ['experience', 'skills', 'salary', 'interview', 'declined'];

/**
 * Rejecting (reason required, HR only) or hiring, with the words the candidate will read. The
 * candidate used to see only a status change; the internal reason still never reaches them.
 */
export default function RejectReasonModal({ kind = 'rejected', candidateName, jobTitle, count = 1, hasEmail = true, onClose, onConfirm }: {
    kind?: 'rejected' | 'hired';
    candidateName: string;
    jobTitle?: string;
    count?: number;
    hasEmail?: boolean;
    onClose: () => void;
    onConfirm: (result: ResultMessage) => Promise<void> | void;
}) {
    const { t } = useTranslation();
    const rejecting = kind === 'rejected';
    const [reason, setReason] = useState('');
    const readyMade = t(`contact.result.${kind}_template`, { job: jobTitle || t('contact.result.this_job') });
    const [message, setMessage] = useState(readyMade);
    const [sendEmail, setSendEmail] = useState(hasEmail);
    const [isSaving, setIsSaving] = useState(false);

    const submit = async () => {
        if (rejecting && !reason.trim()) return toast.error(t('contact.result.reason_required'));
        setIsSaving(true);
        try {
            await onConfirm({ reason: reason.trim() || undefined, candidate_message: message.trim() || undefined, send_email: sendEmail });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog title={t(`contact.result.${kind}_title`)} subtitle={count > 1 ? t('contact.result.many', { count }) : candidateName} onClose={onClose} footer={
            <>
                <button type="button" onClick={onClose} className={btnSecondary}>{t('contact.common.cancel')}</button>
                <button type="button" onClick={submit} disabled={isSaving} className={rejecting ? btnDanger : btnPrimary}>
                    {isSaving && <Loader2 className="h-4 w-4 animate-spin" />} {t(`contact.result.${kind}_confirm`)}
                </button>
            </>
        }>
            <div className="space-y-4">
                {rejecting && (
                    <div>
                        <label htmlFor="reject-reason" className={labelClass}>{t('contact.result.reason')}</label>
                        <div className="mb-2 flex flex-wrap gap-2">
                            {QUICK_REASONS.map(key => {
                                const text = t(`contact.result.quick.${key}`);
                                return (
                                    <button key={key} type="button" onClick={() => setReason(text)} aria-pressed={reason === text}
                                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${reason === text ? 'border-primary-600 text-primary-600' : 'border-border text-text-muted hover:border-border-hover'}`}>
                                        {text}
                                    </button>
                                );
                            })}
                        </div>
                        <textarea id="reject-reason" rows={2} maxLength={500} value={reason} onChange={e => setReason(e.target.value)} placeholder={t('contact.result.reason_placeholder')} className={`${inputClass} resize-none`} />
                    </div>
                )}
                <div>
                    <label htmlFor="result-message" className={labelClass}>{t('contact.result.message')}</label>
                    <TemplatePicker kind={rejecting ? 'rejected' : 'message'} value={message} onChange={setMessage} maxLength={2000} readyMade={readyMade}
                        candidateName={count > 1 ? undefined : candidateName} jobTitle={jobTitle} />
                    <textarea id="result-message" rows={5} maxLength={2000} value={message} onChange={e => setMessage(e.target.value)} className={`${inputClass} resize-none`} />
                </div>
                {hasEmail && (
                    <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" className="h-4 w-4 accent-primary-600" checked={sendEmail} onChange={e => setSendEmail(e.target.checked)} /> {t('contact.common.send_email')}
                    </label>
                )}
                {rejecting && <p className="text-xs text-text-muted">{t('contact.result.final')}</p>}
            </div>
        </Dialog>
    );
}
