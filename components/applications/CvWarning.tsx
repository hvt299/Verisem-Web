'use client';

import { useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnPrimary, btnSecondary, btnSmall, inputClass, labelClass } from '@/components/ui/Dialog';
import { contactService } from '@/features/contact/contact.service';
import { useTranslation } from '@/store/useLanguageStore';
import type { CV } from '@/types';
import { apiError } from '@/utils/download';
import { getCvWarning } from '@/utils/score';

const MIN_LENGTH = 5;

/** The warning HR sees on this CV, and the applicant's explanation of it. */
export default function CvWarning({ cv, onReplied }: { cv: CV; onReplied: (text: string) => void }) {
    const { t } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const [text, setText] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const warning = getCvWarning(cv.candidate_info);
    if (!warning) return null;
    const reply = cv.warning_reply?.text;

    const save = async () => {
        setIsSaving(true);
        try {
            await contactService.replyToWarning(cv.id, text.trim());
            onReplied(text.trim());
            toast.success(t('contact.cv.explain_saved'));
            setIsOpen(false);
        } catch (e) {
            toast.error(apiError(e, t('contact.cv.explain_error')));
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="mt-4 rounded-lg border border-warning-500 p-3 text-xs text-text">
            <p className="flex items-center gap-1.5 font-semibold"><AlertTriangle className="h-4 w-4 shrink-0 text-warning-600 dark:text-warning-400" /> {t('contact.cv.warning_title')}</p>
            <p className="mt-1">{warning}</p>
            <p className="mt-1 wrap-break-word text-text-muted">{reply ? t('contact.cv.your_reply', { text: reply }) : t('contact.cv.warning_hint')}</p>
            <button type="button" onClick={() => { setText(reply || ''); setIsOpen(true); }} className={`${btnSmall} mt-2`}>{t(reply ? 'contact.cv.edit_explain' : 'contact.cv.explain')}</button>
            {isOpen && (
                <Dialog title={t('contact.cv.explain_title')} subtitle={warning} onClose={() => setIsOpen(false)} footer={
                    <>
                        <button type="button" onClick={() => setIsOpen(false)} className={btnSecondary}>{t('contact.common.cancel')}</button>
                        <button type="button" onClick={save} disabled={isSaving || text.trim().length < MIN_LENGTH} className={btnPrimary}>
                            {isSaving && <Loader2 className="h-4 w-4 animate-spin" />} {t('contact.cv.explain_send')}
                        </button>
                    </>
                }>
                    <label htmlFor={`explain-${cv.id}`} className={labelClass}>{t('contact.cv.explain_label')}</label>
                    <textarea id={`explain-${cv.id}`} rows={4} maxLength={1000} value={text} onChange={e => setText(e.target.value)}
                        placeholder={t('contact.cv.explain_placeholder')} className={`${inputClass} resize-none`} />
                </Dialog>
            )}
        </div>
    );
}
