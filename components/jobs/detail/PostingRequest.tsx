'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnPrimary, btnSecondary, inputClass, labelClass } from '@/components/ui/Dialog';
import { ROUTES } from '@/constants/routes';
import { jobService } from '@/features/job/job.service';
import { useWorkspace } from '@/features/workspace/useWorkspace';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { Job, UserRole } from '@/types';
import { apiError } from '@/utils/download';

/** A member's draft: the Owner posts or returns it, the member corrects it and asks again. */
export default function PostingRequest({ job, onChanged }: { job: Job; onChanged: () => void }) {
    const { t } = useTranslation();
    const isOwner = useAuthStore(s => s.user?.role) === UserRole.HR_OWNER;
    const { needsJobApproval } = useWorkspace();
    const [isReturning, setIsReturning] = useState(false);
    const [reason, setReason] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const request = job.posting_request;
    if (!request) return null;
    const isReturned = request.status === 'returned';

    const send = async (action: () => Promise<{ message: string }>) => {
        setIsSaving(true);
        try {
            toast.success((await action()).message);
            setIsReturning(false);
            onChanged();
        } catch (e) {
            toast.error(apiError(e, t('contact.posting.error')));
        } finally {
            setIsSaving(false);
        }
    };
    const post = () => send(() => jobService.setJobStatus(job.id, 'open'));
    const giveBack = () => reason.trim() ? send(() => jobService.returnJob(job.id, reason.trim())) : toast.error(t('contact.approval.reason_required'));

    return (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning-500 bg-surface px-4 py-3 text-sm text-text">
            <div className="min-w-0">
                <p className="wrap-break-word font-semibold">
                    {isReturned ? t('contact.posting.returned', { reason: request.reason || '' }) : isOwner ? t('contact.posting.from', { name: request.requested_by || '' }) : t('contact.posting.badge')}
                </p>
                <p className="mt-0.5 text-text-muted">{t(isReturned && !isOwner ? 'contact.posting.fix_hint' : 'contact.posting.hidden')}</p>
            </div>
            <div className="flex flex-wrap gap-2">
                <Link href={ROUTES.HR_JOB_EDIT(job.id)} className={btnSecondary}>{t('contact.posting.edit')}</Link>
                {isOwner && !isReturned && <button type="button" onClick={() => setIsReturning(true)} disabled={isSaving} className={btnSecondary}>{t('contact.approval.return')}</button>}
                {(isReturned || !needsJobApproval) && (
                    <button type="button" onClick={post} disabled={isSaving} className={btnPrimary}>
                        {isSaving && <Loader2 className="h-4 w-4 animate-spin" />} {t(needsJobApproval ? 'contact.posting.ask_again' : 'contact.posting.post')}
                    </button>
                )}
            </div>
            {isReturning && (
                <Dialog title={t('contact.posting.return_title')} subtitle={job.title} onClose={() => setIsReturning(false)} footer={
                    <>
                        <button type="button" onClick={() => setIsReturning(false)} className={btnSecondary}>{t('contact.common.cancel')}</button>
                        <button type="button" onClick={giveBack} disabled={isSaving} className={btnPrimary}>{isSaving && <Loader2 className="h-4 w-4 animate-spin" />} {t('contact.approval.return')}</button>
                    </>
                }>
                    <label htmlFor="posting-reason" className={labelClass}>{t('contact.approval.reason')}</label>
                    <textarea id="posting-reason" rows={3} maxLength={500} value={reason} onChange={e => setReason(e.target.value)} placeholder={t('contact.posting.reason_placeholder')} className={`${inputClass} resize-none`} />
                </Dialog>
            )}
        </div>
    );
}
