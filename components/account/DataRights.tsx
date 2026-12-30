'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnDanger, btnPrimary, btnSecondary, inputClass, labelClass } from '@/components/ui/Dialog';
import { authService } from '@/features/auth/auth.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';

const PURPOSES = ['personal_data', 'ai_transfer_abroad'] as const;

/** Applicants: withdraw the consent to data processing, agree again, or erase the data and keep the account. */
export default function DataRights() {
    const { t } = useTranslation();
    const { user, updateUser } = useAuthStore();
    const [asking, setAsking] = useState<'stop' | 'erase' | null>(null);
    const [word, setWord] = useState('');
    const [ticked, setTicked] = useState<string[]>([]);
    const [isBusy, setIsBusy] = useState(false);
    const isStopped = !!user?.processing_stopped_at;
    const confirmWord = t('contact.account.delete_word');

    const send = async (call: () => Promise<{ message: string }>, stoppedAt: string | null) => {
        setIsBusy(true);
        try {
            toast.success((await call()).message);
            updateUser({ processing_stopped_at: stoppedAt, policy: null });
            setAsking(null);
            setTicked([]);
        } catch (e) {
            toast.error(apiError(e, t('contact.rights.error')));
        } finally {
            setIsBusy(false);
        }
    };
    const open = (what: 'stop' | 'erase') => { setWord(''); setAsking(what); };

    return (
        <section className="rounded-lg border border-border bg-surface p-6 text-text">
            <h2 className="text-lg font-semibold">{t('contact.rights.title')}</h2>
            <div className="mt-4 divide-y divide-border border-y border-border text-sm">
                <div className="py-4">
                    <h3 className="font-semibold">{t(isStopped ? 'contact.rights.stopped' : 'contact.rights.stop')}</h3>
                    <p className="mt-1 max-w-prose text-text-muted">{t(isStopped ? 'contact.rights.stopped_hint' : 'contact.rights.stop_hint')}</p>
                    {isStopped ? (
                        <>
                            <div className="mt-3 space-y-2">
                                {PURPOSES.map(p => (
                                    <label key={p} className="flex cursor-pointer items-start gap-3">
                                        <input type="checkbox" checked={ticked.includes(p)} onChange={e => setTicked(prev => e.target.checked ? [...prev, p] : prev.filter(x => x !== p))}
                                            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-primary-600" />
                                        <span className="max-w-prose">{t(p === 'personal_data' ? 'contact.rights.agree_data' : 'auth.consent.ai_transfer')}</span>
                                    </label>
                                ))}
                            </div>
                            <button type="button" disabled={isBusy || ticked.length < PURPOSES.length} onClick={() => send(() => authService.resumeProcessing(ticked), null)} className={`${btnPrimary} mt-3`}>
                                {t('contact.rights.resume')}
                            </button>
                        </>
                    ) : <button type="button" onClick={() => open('stop')} className={`${btnSecondary} mt-3`}>{t('contact.rights.stop')}</button>}
                </div>
                <div className="py-4">
                    <h3 className="font-semibold">{t('contact.rights.erase')}</h3>
                    <p className="mt-1 max-w-prose text-text-muted">{t('contact.rights.erase_hint')}</p>
                    <button type="button" onClick={() => open('erase')} className={`${btnSecondary} mt-3`}>{t('contact.rights.erase')}</button>
                </div>
            </div>

            {asking && (
                <Dialog
                    title={t(`contact.rights.${asking}`)}
                    onClose={isBusy ? undefined : () => setAsking(null)}
                    footer={<>
                        <button type="button" onClick={() => setAsking(null)} disabled={isBusy} className={btnSecondary}>{t('contact.common.cancel')}</button>
                        <button type="button" disabled={isBusy || (asking === 'erase' && word.trim().toUpperCase() !== confirmWord)}
                            onClick={() => send(asking === 'stop' ? authService.stopProcessing : authService.eraseData, new Date().toISOString())} className={btnDanger}>
                            {isBusy && <Loader2 className="h-4 w-4 animate-spin" />} {t(`contact.rights.${asking}`)}
                        </button>
                    </>}
                >
                    <ul className="list-disc space-y-1.5 pl-5 text-sm">
                        {[1, 2, 3].map(n => <li key={n}>{t(`contact.rights.${asking}_${n}`)}</li>)}
                    </ul>
                    {asking === 'erase' && (
                        <div className="mt-4">
                            <label htmlFor="erase-word" className={labelClass}>{t('contact.account.delete_type', { word: confirmWord })}</label>
                            <input id="erase-word" value={word} onChange={e => setWord(e.target.value)} autoComplete="off" className={inputClass} />
                        </div>
                    )}
                </Dialog>
            )}
        </section>
    );
}
