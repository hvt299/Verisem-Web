'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnPrimary, btnSecondary, inputClass, labelClass } from '@/components/ui/Dialog';
import { DoNotContactLabel, workspaceService } from '@/features/workspace/workspace.service';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';
import { formatDateTimeShort } from '@/utils/format';

/** Shown wherever HR could contact the person again. */
export function DoNotContactBadge({ label }: { label?: DoNotContactLabel | null }) {
    const { t } = useTranslation();
    if (!label) return null;
    return (
        <span className="wrap-break-word max-w-full rounded border border-warning-500 px-1.5 py-0.5 text-left text-xs font-semibold text-warning-700 dark:text-warning-500"
            title={t('contact.dnc.by', { name: label.by, date: formatDateTimeShort(label.at) })}>
            {t('contact.dnc.badge', { reason: label.reason })}
        </span>
    );
}

/** Adds the label with a reason, or shows it and takes it off. */
export default function DoNotContactModal({ person, name, label, onClose, onChanged }: {
    person: { pool_key: string } | { applicant_user_id: string };
    name: string;
    label?: DoNotContactLabel | null;
    onClose: () => void;
    onChanged: () => void;
}) {
    const { t } = useTranslation();
    const [reason, setReason] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const submit = async () => {
        if (!label && !reason.trim()) return toast.error(t('contact.dnc.reason_required'));
        setIsSaving(true);
        try {
            const res = label ? await workspaceService.removeDoNotContact(label.id) : await workspaceService.addDoNotContact(person, reason.trim());
            toast.success(res.message);
            onChanged();
        } catch (e) {
            toast.error(apiError(e, t('contact.dnc.error')));
            setIsSaving(false);
        }
    };

    return (
        <Dialog title={t('contact.dnc.title')} subtitle={name} onClose={onClose} footer={
            <>
                <button type="button" onClick={onClose} className={btnSecondary}>{t('contact.common.cancel')}</button>
                {(!label || label.can_remove) && (
                    <button type="button" onClick={submit} disabled={isSaving} className={btnPrimary}>{isSaving && <Loader2 className="h-4 w-4 animate-spin" />} {t(label ? 'contact.dnc.remove' : 'contact.dnc.add')}</button>
                )}
            </>
        }>
            {label ? (
                <div className="space-y-2 text-sm">
                    <p className="wrap-break-word whitespace-pre-line font-medium">{label.reason}</p>
                    <p className="text-text-muted">{t('contact.dnc.by', { name: label.by, date: formatDateTimeShort(label.at) })}</p>
                    {!label.can_remove && <p className="text-text-muted">{t('contact.dnc.cannot_remove')}</p>}
                </div>
            ) : (
                <>
                    <label htmlFor="dnc-reason" className={labelClass}>{t('contact.dnc.reason')}</label>
                    <textarea id="dnc-reason" rows={3} maxLength={300} value={reason} onChange={e => setReason(e.target.value)} placeholder={t('contact.dnc.placeholder')} className={`${inputClass} resize-none`} />
                    <p className="mt-2 text-xs text-text-muted">{t('contact.dnc.hint')}</p>
                </>
            )}
        </Dialog>
    );
}
