'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnDanger, btnPrimary, btnSecondary, inputClass, labelClass } from '@/components/ui/Dialog';
import { workspaceService } from '@/features/workspace/workspace.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';
import { formatDate } from '@/utils/format';

/** Owner only: the company stops using Verisem, with 30 days to export its data or change its mind. */
export default function CloseCompany() {
    const { t } = useTranslation();
    const { user, updateUser } = useAuthStore();
    const [isAsking, setIsAsking] = useState(false);
    const [word, setWord] = useState('');
    const [isBusy, setIsBusy] = useState(false);
    const closesAt = user?.company_closes_at;
    const confirmWord = t('contact.leave.word');

    const send = async (close: boolean) => {
        setIsBusy(true);
        try {
            const res: { message: string; closes_at?: string } = await (close ? workspaceService.closeCompany() : workspaceService.keepCompany());
            toast.success(res.message);
            updateUser({ company_closes_at: res.closes_at || null });
            setIsAsking(false);
        } catch (e) {
            toast.error(apiError(e, t('contact.leave.error')));
        } finally {
            setIsBusy(false);
        }
    };

    return (
        <section className="rounded-lg border border-border bg-surface p-6 text-sm text-text">
            <h2 className="text-lg font-semibold">{t('contact.leave.title')}</h2>
            <p className="mt-1 max-w-prose text-text-muted">{closesAt ? t('contact.leave.waiting', { date: formatDate(closesAt) }) : t('contact.leave.hint')}</p>
            {closesAt
                ? <button type="button" onClick={() => send(false)} disabled={isBusy} className={`${btnPrimary} mt-4`}>{t('contact.leave.cancel')}</button>
                : <button type="button" onClick={() => { setWord(''); setIsAsking(true); }} className={`${btnSecondary} mt-4`}>{t('contact.leave.submit')}</button>}
            {isAsking && (
                <Dialog
                    title={t('contact.leave.title')}
                    onClose={isBusy ? undefined : () => setIsAsking(false)}
                    footer={<>
                        <button type="button" onClick={() => setIsAsking(false)} disabled={isBusy} className={btnSecondary}>{t('contact.common.cancel')}</button>
                        <button type="button" onClick={() => send(true)} disabled={isBusy || word.trim().toUpperCase() !== confirmWord} className={btnDanger}>
                            {isBusy && <Loader2 className="h-4 w-4 animate-spin" />} {t('contact.leave.submit')}
                        </button>
                    </>}
                >
                    <ul className="list-disc space-y-1.5 pl-5">{[1, 2, 3, 4].map(n => <li key={n}>{t(`contact.leave.step_${n}`)}</li>)}</ul>
                    <label htmlFor="leave-word" className={`${labelClass} mt-4`}>{t('contact.account.delete_type', { word: confirmWord })}</label>
                    <input id="leave-word" value={word} onChange={e => setWord(e.target.value)} autoComplete="off" className={inputClass} />
                </Dialog>
            )}
        </section>
    );
}
