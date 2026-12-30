'use client';

import { useState } from 'react';
import { Loader2, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnPrimary, btnSecondary, btnSmall, inputClass, labelClass } from '@/components/ui/Dialog';
import { contactService, Onboarding } from '@/features/contact/contact.service';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';
import { toLocalDateInput } from '@/components/jobs/JobCampaignForm/job-form.utils';

const RESULTS = ['started', 'no_show', null] as const;
const PROBATION = ['passed', 'failed', 'extended'] as const;
const MAX_DOCUMENTS = 20;
const toDay = (iso?: string | null) => iso ? toLocalDateInput(new Date(/Z|[+-]\d\d:\d\d$/.test(iso) ? iso : `${iso}Z`)) : '';
const toIso = (day: string) => day ? new Date(`${day}T00:00:00`).toISOString() : null;

/** After "hired": did the person come to work, the papers received (names only), the probation. */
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
    const [startDate, setStartDate] = useState(toDay(current?.start_date));
    const [probationEnd, setProbationEnd] = useState(toDay(current?.probation_end));
    const [probationResult, setProbationResult] = useState(current?.probation_result || '');
    const [documents, setDocuments] = useState(current?.documents || []);
    const [newDocument, setNewDocument] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const addDocuments = (names: string[]) => {
        const known = new Set(documents.map(d => d.name.toLowerCase()));
        const added = names.map(n => n.trim()).filter(n => n && !known.has(n.toLowerCase()));
        setDocuments([...documents, ...added.map(name => ({ name, done: false }))].slice(0, MAX_DOCUMENTS));
        setNewDocument('');
    };

    const save = async () => {
        const started = result === 'started';
        if (started && startDate && probationEnd && probationEnd < startDate) return toast.error(t('contact.onboarding.end_before_start'));
        const pending = newDocument.trim() && documents.length < MAX_DOCUMENTS ? [{ name: newDocument.trim(), done: false }] : [];
        const value: Onboarding = {
            result,
            start_date: started ? toIso(startDate) : null,
            probation_end: started ? toIso(probationEnd) : null,
            probation_result: started ? (probationResult || null) as Onboarding['probation_result'] : null,
            documents: result === 'no_show' ? [] : [...documents, ...pending],
            note: note.trim() || null,
        };
        setIsSaving(true);
        try {
            toast.success((await contactService.setOnboarding(applicationId, value)).message);
            onSaved(value.result || value.note || value.documents?.length ? value : null);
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
            {result === 'started' && (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div>
                        <label htmlFor="onboarding-start" className={labelClass}>{t('contact.onboarding.start_date')}</label>
                        <input id="onboarding-start" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className={inputClass} />
                    </div>
                    <div>
                        <label htmlFor="onboarding-end" className={labelClass}>{t('contact.onboarding.probation_end')}</label>
                        <input id="onboarding-end" type="date" min={startDate || undefined} value={probationEnd} onChange={e => setProbationEnd(e.target.value)} className={inputClass} />
                    </div>
                    <div className="sm:col-span-2">
                        <label htmlFor="onboarding-probation" className={labelClass}>{t('contact.onboarding.probation_result')}</label>
                        <select id="onboarding-probation" value={probationResult} onChange={e => setProbationResult(e.target.value)} className={inputClass}>
                            <option value="">{t('contact.onboarding.probation.none')}</option>
                            {PROBATION.map(value => <option key={value} value={value}>{t(`contact.onboarding.probation.${value}`)}</option>)}
                        </select>
                        <p className="mt-1.5 text-xs text-text-muted">{t(probationResult === 'extended' ? 'contact.onboarding.extended_hint' : 'contact.onboarding.reminder_hint')}</p>
                    </div>
                </div>
            )}
            {result !== 'no_show' && (
                <fieldset className="mt-4">
                    <legend className={labelClass}>{t('contact.onboarding.documents')}</legend>
                    {documents.map((doc, i) => (
                        <div key={doc.name} className="flex items-center justify-between gap-2 border-b border-border py-1.5 text-sm">
                            <label className="flex min-w-0 cursor-pointer items-center gap-3">
                                <input type="checkbox" className="h-4 w-4 shrink-0 accent-primary-600" checked={doc.done} onChange={() => setDocuments(documents.map((d, j) => j === i ? { ...d, done: !d.done } : d))} />
                                <span className="wrap-break-word min-w-0">{doc.name}</span>
                            </label>
                            <button type="button" onClick={() => setDocuments(documents.filter((_, j) => j !== i))} aria-label={t('contact.onboarding.remove_document', { name: doc.name })} className="shrink-0 rounded-lg p-1.5 text-text-muted hover:bg-surface-hover hover:text-text"><X className="h-4 w-4" /></button>
                        </div>
                    ))}
                    {documents.length < MAX_DOCUMENTS && (
                        <div className="mt-2 flex gap-2">
                            <input value={newDocument} maxLength={100} onChange={e => setNewDocument(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addDocuments([newDocument]); } }} aria-label={t('contact.onboarding.document_name')} placeholder={t('contact.onboarding.document_name')} className={inputClass} />
                            <button type="button" onClick={() => addDocuments([newDocument])} disabled={!newDocument.trim()} className={btnSecondary}><Plus className="h-4 w-4" /> {t('contact.onboarding.add_document')}</button>
                        </div>
                    )}
                    {!documents.length && <button type="button" onClick={() => addDocuments(t('contact.onboarding.common_documents').split(';'))} className={`${btnSmall} mt-2`}>{t('contact.onboarding.use_common')}</button>}
                </fieldset>
            )}
            <div className="mt-4">
                <label htmlFor="onboarding-note" className={labelClass}>{t('contact.onboarding.note')}</label>
                <textarea id="onboarding-note" rows={2} maxLength={500} value={note} onChange={e => setNote(e.target.value)} className={`${inputClass} resize-none`} />
            </div>
            <p className="mt-4 text-xs text-text-muted">{t('contact.onboarding.hint')}</p>
        </Dialog>
    );
}
