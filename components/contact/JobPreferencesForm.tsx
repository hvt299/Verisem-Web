'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { btnPrimary, btnSecondary, inputClass, labelClass } from '@/components/ui/Dialog';
import IndustryPicker from '@/components/pickers/IndustryPicker';
import { INDUSTRIES } from '@/constants/job.constants';
import { contactService, JobPreferences } from '@/features/contact/contact.service';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';

const WORK_MODES: JobPreferences['remote_flexibility'][] = ['any', 'onsite_only', 'hybrid', 'remote_only'];
const MAX = 10;
const NONE: JobPreferences = { remote_flexibility: 'any', preferred_industries: [], strictly_avoided_keywords: [] };

/** Narrows "Gợi ý cho bạn" and the weekly e-mail. Salary and places are those of the profile above. */
export default function JobPreferencesForm() {
    const { t } = useTranslation();
    const { data, isPending, isError, refetch } = useQuery({ queryKey: ['job-preferences'], queryFn: contactService.jobPreferences, staleTime: 0 });
    return (
        <section className="rounded-lg border border-border bg-surface p-5 text-text" aria-labelledby="job-preferences">
            <h2 id="job-preferences" className="text-base font-semibold">{t('contact.preferences.title')}</h2>
            <p className="mt-1 text-sm text-text-muted">{t('contact.preferences.subtitle')}</p>
            {isPending ? <Loader2 className="mt-4 h-5 w-5 animate-spin text-text-muted" />
                : isError ? <p className="mt-4 text-sm">{t('contact.preferences.load_error')} <button type="button" onClick={() => refetch()} className="font-semibold text-primary-600 dark:text-primary-400 hover:underline">{t('contact.preferences.retry')}</button></p>
                    : <Fields saved={{ ...NONE, ...data }} />}
        </section>
    );
}

function Fields({ saved }: { saved: JobPreferences }) {
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const [mode, setMode] = useState(saved.remote_flexibility);
    const [industries, setIndustries] = useState(saved.preferred_industries);
    const [words, setWords] = useState(saved.strictly_avoided_keywords);
    const [word, setWord] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const withWord = () => {
        const text = word.trim();
        return text && words.length < MAX && !words.some(w => w.toLowerCase() === text.toLowerCase()) ? [...words, text] : words;
    };
    const addWord = () => { setWords(withWord()); setWord(''); };

    const save = async () => {
        const body = { remote_flexibility: mode, preferred_industries: industries, strictly_avoided_keywords: withWord() };
        setIsSaving(true);
        try {
            toast.success((await contactService.saveJobPreferences(body)).message);
            setWords(body.strictly_avoided_keywords);
            setWord('');
            queryClient.setQueryData(['job-preferences'], body);
        } catch (e) {
            toast.error(apiError(e, t('contact.preferences.error')));
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="mt-4 space-y-5">
            <div className="max-w-lg">
                <label htmlFor="preference-industries" className={labelClass}>{t('contact.preferences.industries')}</label>
                <p className="mb-2 text-xs text-text-muted">{t('contact.preferences.industries_hint', { max: MAX })}</p>
                {!!industries.length && (
                    <ul className="mb-2 flex flex-wrap gap-2">
                        {industries.map(value => {
                            const name = INDUSTRIES.find(i => i.value === value)?.label || value;
                            return (
                                <li key={value} className="flex max-w-full items-center gap-1 rounded-lg border border-border py-1 pl-3 pr-1 text-sm">
                                    <span className="wrap-break-word min-w-0">{name}</span>
                                    <button type="button" onClick={() => setIndustries(industries.filter(i => i !== value))} aria-label={t('pickers.location.remove', { name })} className="shrink-0 rounded-lg p-1 text-text-muted hover:bg-surface-hover hover:text-text"><X className="h-4 w-4" /></button>
                                </li>
                            );
                        })}
                    </ul>
                )}
                <IndustryPicker id="preference-industries" multiple max={MAX} label={t('contact.preferences.industries')} placeholder={t('pickers.industry.choose')} value={industries} onChange={setIndustries} />
            </div>
            <div className="max-w-sm">
                <label htmlFor="preference-mode" className={labelClass}>{t('contact.preferences.work_mode')}</label>
                <select id="preference-mode" value={mode} onChange={e => setMode(e.target.value as typeof mode)} className={inputClass}>
                    {WORK_MODES.map(value => <option key={value} value={value}>{t(`contact.preferences.modes.${value}`)}</option>)}
                </select>
            </div>
            <div className="max-w-lg">
                <label htmlFor="preference-word" className={labelClass}>{t('contact.preferences.avoided')}</label>
                <p className="mb-2 text-xs text-text-muted">{t('contact.preferences.avoided_hint')}</p>
                {!!words.length && (
                    <ul className="mb-2 flex flex-wrap gap-2">
                        {words.map(w => (
                            <li key={w} className="flex max-w-full items-center gap-1 rounded-lg border border-border py-1 pl-3 pr-1 text-sm">
                                <span className="wrap-break-word min-w-0">{w}</span>
                                <button type="button" onClick={() => setWords(words.filter(x => x !== w))} aria-label={t('contact.preferences.remove_word', { word: w })} className="shrink-0 rounded-lg p-1 text-text-muted hover:bg-surface-hover hover:text-text"><X className="h-4 w-4" /></button>
                            </li>
                        ))}
                    </ul>
                )}
                {words.length < MAX && (
                    <div className="flex gap-2">
                        <input id="preference-word" value={word} maxLength={50} onChange={e => setWord(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addWord(); } }} placeholder={t('contact.preferences.avoided_placeholder')} className={inputClass} />
                        <button type="button" onClick={addWord} disabled={!word.trim()} className={btnSecondary}><Plus className="h-4 w-4" /> {t('contact.preferences.add_word')}</button>
                    </div>
                )}
            </div>
            <button type="button" onClick={save} disabled={isSaving} className={btnPrimary}>{isSaving && <Loader2 className="h-4 w-4 animate-spin" />} {t('contact.preferences.save')}</button>
        </div>
    );
}
