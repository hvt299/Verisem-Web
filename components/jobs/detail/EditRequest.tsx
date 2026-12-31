'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnPrimary, btnSecondary, inputClass, labelClass } from '@/components/ui/Dialog';
import { ROUTES } from '@/constants/routes';
import { jobService } from '@/features/job/job.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { Job, UserRole } from '@/types';
import { apiError } from '@/utils/download';

/** A member's edit of a posted job: the Owner compares both versions, then applies or returns it. */
export default function EditRequest({ job, onChanged }: { job: Job; onChanged: () => void }) {
    const { t } = useTranslation();
    const isOwner = useAuthStore(s => s.user?.role) === UserRole.HR_OWNER;
    const [isOpen, setIsOpen] = useState(false);
    const [isReturning, setIsReturning] = useState(false);
    const [reason, setReason] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const request = job.edit_request;
    if (!request) return null;
    const isReturned = request.status === 'returned';
    const close = () => { setIsOpen(false); setIsReturning(false); };

    const send = async (action: () => Promise<{ message: string }>) => {
        setIsSaving(true);
        try {
            toast.success((await action()).message);
            close();
            onChanged();
        } catch (e) {
            toast.error(apiError(e, t('contact.job_edit.error')));
        } finally {
            setIsSaving(false);
        }
    };
    const giveBack = () => reason.trim()
        ? send(() => jobService.decideEdit(job.id, request.id, false, reason.trim()))
        : toast.error(t('contact.approval.reason_required'));
    const spinner = isSaving && <Loader2 className="h-4 w-4 animate-spin" />;
    const editLink = <Link href={ROUTES.HR_JOB_EDIT(job.id)} className={btnSecondary}>{t('contact.job_edit.edit')}</Link>;

    return (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning-500 bg-surface px-4 py-3 text-sm text-text">
            <div className="min-w-0">
                <p className="wrap-break-word font-semibold">
                    {isReturned ? t('contact.job_edit.returned', { reason: request.reason || '' }) : isOwner ? t('contact.job_edit.from', { name: request.requested_by || '' }) : t('contact.job_edit.badge')}
                </p>
                <p className="mt-0.5 text-text-muted">{t('contact.job_edit.live')}</p>
            </div>
            <button type="button" onClick={() => setIsOpen(true)} className={isOwner && !isReturned ? btnPrimary : btnSecondary}>{t('contact.job_edit.view')}</button>
            {isOpen && (
                <Dialog wide title={t('contact.job_edit.title')} subtitle={job.title} onClose={close} footer={isReturning ? (
                    <>
                        <button type="button" onClick={() => setIsReturning(false)} className={btnSecondary}>{t('contact.common.cancel')}</button>
                        <button type="button" onClick={giveBack} disabled={isSaving} className={btnPrimary}>{spinner} {t('contact.approval.return')}</button>
                    </>
                ) : (
                    <>
                        {(!isOwner || isReturned) && <button type="button" onClick={() => send(() => jobService.dropEdit(job.id, request.id))} disabled={isSaving} className={btnSecondary}>{t('contact.job_edit.drop')}</button>}
                        {isOwner && !isReturned && <button type="button" onClick={() => setIsReturning(true)} disabled={isSaving} className={btnSecondary}>{t('contact.approval.return')}</button>}
                        {editLink}
                        {isOwner && !isReturned && <button type="button" onClick={() => send(() => jobService.decideEdit(job.id, request.id, true))} disabled={isSaving} className={btnPrimary}>{spinner} {t('contact.job_edit.apply')}</button>}
                    </>
                )}>
                    {isReturning ? (
                        <>
                            <label htmlFor="edit-reason" className={labelClass}>{t('contact.approval.reason')}</label>
                            <textarea id="edit-reason" rows={3} maxLength={500} value={reason} onChange={e => setReason(e.target.value)} placeholder={t('contact.posting.reason_placeholder')} className={`${inputClass} resize-none`} />
                        </>
                    ) : (
                        <>
                            <dl className="divide-y divide-border">
                                {request.changes?.map(change => (
                                    <div key={change.field} className="py-3 first:pt-0">
                                        <dt className="mb-1.5 text-sm font-semibold">{t(`contact.job_edit.fields.${change.field}`)}</dt>
                                        <dd className="grid gap-3 text-sm sm:grid-cols-2">
                                            {(['before', 'after'] as const).map(side => (
                                                <div key={side} className="min-w-0">
                                                    <p className="text-xs text-text-muted">{t(`contact.job_edit.${side}`)}</p>
                                                    <p className={`wrap-break-word mt-0.5 max-h-60 overflow-y-auto whitespace-pre-line ${side === 'before' ? 'text-text-muted' : ''}`}>{change[side] || t('contact.job_edit.empty')}</p>
                                                </div>
                                            ))}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                            {isOwner && !isReturned && <p className="mt-3 text-xs text-text-muted">{t('contact.job_edit.apply_hint')}</p>}
                        </>
                    )}
                </Dialog>
            )}
        </div>
    );
}
