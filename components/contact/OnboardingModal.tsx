'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnPrimary, btnSecondary, inputClass, labelClass } from '@/components/ui/Dialog';
import { contactService, Onboarding } from '@/features/contact/contact.service';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';

const RESULTS = ['started', 'no_show', null] as const;

/** Did the hired person come to work? Internal: the candidate is not told. */
export default function OnboardingModal({ applicationId, candidateName, current, onClose, onSaved }: {
    applicationId: string;
    candidateName: string;
    current?: Onboarding | null;
    onClose: () => void;
    onSaved: (value: Onboarding | null) => void;
}) {
    const { t } = useTranslation();
    const [result, setResult] = useState<Onboarding['result'] | null>(current?.result ?? null);
    const [note, setNote] = useState(current?.note || '');
    const [isSaving, setIsSaving] = useState(false);

    const save = async () => {
        setIsSaving(true);
        try {
            const text = note.trim() || null;
            toast.success((await contactService.setOnboarding(applicationId, result, text)).message);
            onSaved(result && { result, note: text });
        } catch (e) {
            toast.error(apiError(e, t('contact.onboarding.error')));
            setIsSaving(false);
        }
    };

    return (
        <Dialog title={t('contact.onboarding.title')} subtitle={candidateName} onClose={onClose} footer={
            <>
                <button type="button" onClick={onClose} className={btnSecondary}>{t('contact.common.cancel')}</button>
                <button type="button" onClick={save} disabled={isSaving} className={btnPrimary}>{isSaving && <Loader2 className="h-4 w-4 animate-spin" />} {t('contact.onboarding.save')}</button>
            </>
        }>
            <fieldset className="space-y-2">
                <legend className="sr-only">{t('contact.onboarding.title')}</legend>
                {RESULTS.map(value => (
                    <label key={value || 'unknown'} className="flex cursor-pointer items-center gap-3 rounded-lg border border-border px-3 py-2.5 text-sm">
                        <input type="radio" name="onboarding" className="h-4 w-4 accent-primary-600" checked={result === value} onChange={() => setResult(value)} /> {t(`contact.onboarding.${value || 'unknown'}`)}
                    </label>
                ))}
            </fieldset>
            {result && (
                <div className="mt-4">
                    <label htmlFor="onboarding-note" className={labelClass}>{t('contact.onboarding.note')}</label>
                    <textarea id="onboarding-note" rows={2} maxLength={500} value={note} onChange={e => setNote(e.target.value)} className={`${inputClass} resize-none`} />
                </div>
            )}
            <p className="mt-4 text-xs text-text-muted">{t('contact.onboarding.hint')}</p>
        </Dialog>
    );
}
