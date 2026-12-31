'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnPrimary, inputClass, labelClass } from '@/components/ui/Dialog';
import { contactService, ScorecardList } from '@/features/contact/contact.service';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';
import { FormSkeleton } from '@/components/ui/Skeletons';
import LoadError from '@/components/ui/LoadError';
import { useLoadState } from '@/hooks/useLoadState';

const CHOICES = ['strong_hire', 'hire', 'maybe', 'no_hire'];

/** Scorecards of one interview round: write one's own, then read the others'. */
export default function ScorecardModal({ roundId, title, onClose, onSaved }: { roundId: string; title: string; onClose: () => void; onSaved?: () => void }) {
    const { t } = useTranslation();
    const [list, setList] = useState<ScorecardList | null>(null);
    const [form, setForm] = useState({ overall_rating: 0, strengths: '', concerns: '', recommendation: '' });
    const [isSaving, setIsSaving] = useState(false);
    const { hasError, setHasError, attempt, retry } = useLoadState();

    const load = useCallback(async () => {
        try {
            const res = await contactService.scorecards(roundId);
            setList(res);
            if (res.mine) setForm({ overall_rating: res.mine.overall_rating, strengths: res.mine.strengths || '', concerns: res.mine.concerns || '', recommendation: res.mine.recommendation });
        } catch {
            setHasError(true);
        }
    }, [roundId, setHasError]);
    useEffect(() => { load(); }, [load, attempt]);

    const save = async () => {
        if (!form.overall_rating || !form.recommendation) return toast.error(t('contact.scorecard.required'));
        setIsSaving(true);
        try {
            await contactService.sendScorecard(roundId, { ...form, strengths: form.strengths.trim() || undefined, concerns: form.concerns.trim() || undefined });
            toast.success(t('contact.scorecard.saved'));
            onSaved?.();
            await load();
        } catch (e) {
            toast.error(apiError(e, t('contact.scorecard.error')));
        } finally {
            setIsSaving(false);
        }
    };

    const choice = (selected: boolean) => `rounded-lg border px-3 py-1.5 text-sm font-semibold ${selected ? 'border-primary-600 bg-primary-600 text-white' : 'border-border text-text hover:border-border-hover'}`;

    return (
        <Dialog title={t('contact.scorecard.title')} subtitle={title} onClose={onClose}>
            {!list ? (hasError ? <LoadError compact onRetry={retry} /> : <FormSkeleton bare fields={4} />) : (
                <div className="space-y-6">
                    {list.can_submit && (
                        <div className="space-y-4">
                            <fieldset>
                                <legend className={labelClass}>{t('contact.scorecard.rating')}</legend>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map(n => <button key={n} type="button" aria-pressed={form.overall_rating === n} onClick={() => setForm({ ...form, overall_rating: n })} className={choice(form.overall_rating === n)}>{n}</button>)}
                                </div>
                            </fieldset>
                            <div>
                                <label htmlFor="sc-strengths" className={labelClass}>{t('contact.scorecard.strengths')}</label>
                                <textarea id="sc-strengths" rows={3} maxLength={2000} value={form.strengths} onChange={e => setForm({ ...form, strengths: e.target.value })} className={`${inputClass} resize-none`} />
                            </div>
                            <div>
                                <label htmlFor="sc-concerns" className={labelClass}>{t('contact.scorecard.concerns')}</label>
                                <textarea id="sc-concerns" rows={3} maxLength={2000} value={form.concerns} onChange={e => setForm({ ...form, concerns: e.target.value })} className={`${inputClass} resize-none`} />
                            </div>
                            <fieldset>
                                <legend className={labelClass}>{t('contact.scorecard.recommendation')}</legend>
                                <div className="flex flex-wrap gap-2">
                                    {CHOICES.map(c => <button key={c} type="button" aria-pressed={form.recommendation === c} onClick={() => setForm({ ...form, recommendation: c })} className={choice(form.recommendation === c)}>{t(`contact.scorecard.${c}`)}</button>)}
                                </div>
                            </fieldset>
                            <button type="button" onClick={save} disabled={isSaving} className={btnPrimary}>
                                {isSaving && <Loader2 className="h-4 w-4 animate-spin" />} {t(list.mine ? 'contact.scorecard.update' : 'contact.scorecard.submit')}
                            </button>
                        </div>
                    )}
                    {!list.can_submit && list.block_reason && <p className="text-sm text-text-muted">{list.block_reason}</p>}
                    <div className={list.can_submit ? 'border-t border-border pt-4' : ''}>
                        <h4 className="text-sm font-semibold">{t('contact.scorecard.received', { submitted: list.submitted, expected: list.expected })}</h4>
                        {list.hidden_until_submitted && <p className="mt-1 text-sm text-text-muted">{t('contact.scorecard.hidden')}</p>}
                        <ul className="mt-3 space-y-3">
                            {list.data.map(r => (
                                <li key={r.id} className="rounded-lg border border-border p-3 text-sm">
                                    <p className="flex flex-wrap justify-between gap-2 font-semibold">
                                        <span>{r.interviewer_name}{r.is_mine ? ` (${t('contact.scorecard.you')})` : ''}</span>
                                        <span>{r.overall_rating}/5 · {t(`contact.scorecard.${r.recommendation}`)}</span>
                                    </p>
                                    {r.strengths && <p className="mt-1 whitespace-pre-line"><span className="text-text-muted">{t('contact.scorecard.strengths')}: </span>{r.strengths}</p>}
                                    {r.concerns && <p className="mt-1 whitespace-pre-line"><span className="text-text-muted">{t('contact.scorecard.concerns')}: </span>{r.concerns}</p>}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
        </Dialog>
    );
}
