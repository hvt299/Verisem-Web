'use client';

import { useState } from 'react';
import { Loader2, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnPrimary, btnSecondary, inputClass, labelClass } from '@/components/ui/Dialog';
import { candidateService } from '@/features/candidate/candidate.service';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';

/** Invite a hunted candidate to a job, with HR's own words. */
export default function InviteModal({ applicantId, name, jobs, jobId, onClose, onInvited }: {
    applicantId: string;
    name: string;
    /** Open jobs to choose from; one job when the caller already chose it. */
    jobs: { id: string; title: string }[];
    jobId?: string;
    onClose: () => void;
    onInvited: (jobId: string) => void;
}) {
    const { t } = useTranslation();
    const [selected, setSelected] = useState(jobId || jobs[0]?.id || '');
    const [message, setMessage] = useState('');
    const [isSending, setIsSending] = useState(false);

    const send = async () => {
        setIsSending(true);
        try {
            await candidateService.inviteCandidate(applicantId, selected, message.trim() || undefined);
            toast.success(t('contact.invite.sent', { name }));
            onInvited(selected);
        } catch (e) {
            toast.error(apiError(e, t('contact.invite.error')));
        } finally {
            setIsSending(false);
        }
    };

    return (
        <Dialog title={t('contact.invite.title')} subtitle={name} onClose={onClose} footer={
            <>
                <button type="button" onClick={onClose} className={btnSecondary}>{t('contact.common.cancel')}</button>
                <button type="button" onClick={send} disabled={isSending || !selected} className={btnPrimary}>
                    {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {t('contact.invite.send')}
                </button>
            </>
        }>
            <div className="space-y-4">
                <div>
                    <label htmlFor="invite-job" className={labelClass}>{t('contact.invite.job')}</label>
                    <select id="invite-job" value={selected} onChange={e => setSelected(e.target.value)} disabled={!!jobId} className={inputClass}>
                        {jobs.length === 0 && <option value="">{t('contact.invite.no_job')}</option>}
                        {jobs.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="invite-message" className={labelClass}>{t('contact.invite.message')}</label>
                    <textarea id="invite-message" rows={4} maxLength={1000} value={message} onChange={e => setMessage(e.target.value)}
                        placeholder={t('contact.invite.placeholder')} className={`${inputClass} resize-none`} />
                </div>
                <p className="text-xs text-text-muted">{t('contact.invite.hint')}</p>
            </div>
        </Dialog>
    );
}
