'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnPrimary, btnSecondary, inputClass, labelClass } from '@/components/ui/Dialog';
import { contactService } from '@/features/contact/contact.service';
import { ClosingSummary, jobService } from '@/features/job/job.service';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';

const BATCH = 100; // the bulk endpoint takes at most 100 applications a call

/** Closes a job and, if HR chooses to, answers the applicants who are still waiting. */
export default function CloseJobDialog({ job, onClose, onClosed }: {
    job: { id: string; title: string };
    onClose: () => void;
    onClosed: () => void;
}) {
    const { t } = useTranslation();
    const [summary, setSummary] = useState<ClosingSummary | null>(null);
    const [reply, setReply] = useState(false);
    const [sendEmail, setSendEmail] = useState(true);
    const [message, setMessage] = useState(() => t('contact.closing.default_message', { job: job.title }));
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        jobService.getClosingSummary(job.id).then(setSummary).catch(e => {
            toast.error(apiError(e, t('contact.closing.load_error')));
            onClose();
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [job.id]);

    const waiting = summary?.waiting_ids.length ?? 0;

    const submit = async () => {
        if (!summary) return;
        setIsSaving(true);
        try {
            await jobService.setJobStatus(job.id, 'closed');
        } catch (e) {
            toast.error(apiError(e, t('contact.closing.error')));
            setIsSaving(false);
            return;
        }
        let answered = 0;
        if (reply) {
            try {
                for (let i = 0; i < waiting; i += BATCH) {
                    const res = await contactService.bulkStatus({
                        application_ids: summary.waiting_ids.slice(i, i + BATCH), status: 'rejected',
                        rejection_reason: t('contact.closing.reason'), candidate_message: message.trim() || undefined, send_email: sendEmail
                    });
                    answered += res.updated_ids.length;
                }
            } catch {
                // reported below: the job is closed, the rest can be answered from the list
            }
        }
        if (reply && answered < waiting) toast.error(t('contact.closing.partly', { done: answered, count: waiting }));
        else toast.success(reply ? t('contact.closing.done_replied', { count: answered }) : t('contact.closing.done'));
        onClosed();
    };

    return (
        <Dialog
            title={t('contact.closing.title')}
            subtitle={job.title}
            onClose={isSaving ? () => undefined : onClose}
            footer={<>
                <button type="button" onClick={onClose} disabled={isSaving} className={btnSecondary}>{t('contact.common.cancel')}</button>
                <button type="button" onClick={submit} disabled={!summary || isSaving} className={btnPrimary}>
                    {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                    {reply ? t('contact.closing.submit_reply', { count: waiting }) : t('contact.closing.submit')}
                </button>
            </>}
        >
            {!summary ? <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary-600 dark:text-primary-400" /></div> : (
                <div className="space-y-4 text-sm">
                    <p>{t('contact.closing.effect')}</p>
                    {!!summary.headcount && <p className="text-text-muted">{t('contact.closing.hired', { hired: summary.hired, total: summary.headcount })}</p>}

                    {waiting > 0 && (
                        <div className="rounded-lg border border-border p-4">
                            <label className="flex cursor-pointer items-start gap-3">
                                <input type="checkbox" checked={reply} onChange={e => setReply(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-primary-600" />
                                <span>
                                    <span className="block font-semibold">{t('contact.closing.reply', { count: waiting })}</span>
                                    <span className="mt-0.5 block text-text-muted">{t('contact.closing.reply_hint')}</span>
                                </span>
                            </label>
                            {reply && (
                                <div className="mt-4 space-y-3">
                                    <div>
                                        <label htmlFor="closing-message" className={labelClass}>{t('contact.closing.message')}</label>
                                        <textarea id="closing-message" rows={5} maxLength={2000} value={message} onChange={e => setMessage(e.target.value)} className={inputClass} />
                                    </div>
                                    <label className="flex cursor-pointer items-center gap-2">
                                        <input type="checkbox" checked={sendEmail} onChange={e => setSendEmail(e.target.checked)} className="h-4 w-4 accent-primary-600" />
                                        {t('contact.common.send_email')}
                                    </label>
                                </div>
                            )}
                        </div>
                    )}
                    {summary.in_progress > 0 && <p className="text-text-muted">{t('contact.closing.in_progress', { count: summary.in_progress })}</p>}
                </div>
            )}
        </Dialog>
    );
}
