'use client';

import { useState } from 'react';
import { Loader2, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnPrimary, btnSecondary, inputClass, labelClass } from '@/components/ui/Dialog';
import { DoNotContactBadge } from '@/components/contact/DoNotContact';
import TemplatePicker from '@/components/contact/TemplatePicker';
import type { DoNotContactLabel } from '@/features/workspace/workspace.service';
import { candidateService } from '@/features/candidate/candidate.service';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';
import { formatDateTimeShort } from '@/utils/format';
import OptionPicker from '@/components/pickers/OptionPicker';

/** Invite a hunted candidate to a job, with HR's own words. */
export default function InviteModal({ applicantId, name, jobs, jobId, label, onClose, onInvited }: {
    applicantId: string;
    name: string;
    /** Open jobs to choose from; one job when the caller already chose it. */
    jobs: { id: string; title: string }[];
    jobId?: string;
    /** The company decided not to contact this person again: sending asks for a second look. */
    label?: DoNotContactLabel | null;
    onClose: () => void;
    onInvited: (jobId: string) => void;
}) {
    const { t } = useTranslation();
    const [selected, setSelected] = useState(jobId || jobs[0]?.id || '');
    const [message, setMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [anyway, setAnyway] = useState(false);

    const send = async () => {
        setIsSending(true);
        try {
            await candidateService.inviteCandidate(applicantId, selected, message.trim() || undefined, anyway);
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
                <button type="button" onClick={send} disabled={isSending || !selected || (!!label && !anyway)} className={btnPrimary}>
                    {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {t('contact.invite.send')}
                </button>
            </>
        }>
            <div className="space-y-4">
                {label && (
                    <div className="space-y-2 rounded-lg border border-warning-500 px-3 py-2.5 text-sm">
                        <DoNotContactBadge label={label} />
                        <p className="text-text-muted">{t('contact.dnc.by', { name: label.by, date: formatDateTimeShort(label.at) })}</p>
                        <label className="flex items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-primary-600" checked={anyway} onChange={e => setAnyway(e.target.checked)} /> {t('contact.dnc.anyway')}</label>
                    </div>
                )}
                <div>
                    <label htmlFor="invite-job" className={labelClass}>{t('contact.invite.job')}</label>
                    <OptionPicker
                        id="invite-job" label={t('contact.invite.job')} placeholder={jobs.length ? t('contact.invite.choose_job') : t('contact.invite.no_job')} clearable={false}
                        disabled={!!jobId || !jobs.length} groups={[{ options: jobs.map(j => ({ value: j.id, label: j.title })) }]} value={selected ? [selected] : []} onChange={([id]) => setSelected(id)}
                    />
                </div>
                <div>
                    <label htmlFor="invite-message" className={labelClass}>{t('contact.invite.message')}</label>
                    <TemplatePicker kind="invite" value={message} onChange={setMessage} maxLength={1000}
                        candidateName={name.endsWith('.') ? undefined : name /* "Bùi S. Đ.": hidden until they agree */} jobTitle={jobs.find(j => j.id === selected)?.title} />
                    <textarea id="invite-message" rows={4} maxLength={1000} value={message} onChange={e => setMessage(e.target.value)}
                        placeholder={t('contact.invite.placeholder')} className={`${inputClass} resize-none`} />
                </div>
                <p className="text-xs text-text-muted">{t('contact.invite.hint')}</p>
            </div>
        </Dialog>
    );
}
