'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Loader2, MailOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnPrimary, btnSecondary } from '@/components/ui/Dialog';
import { ROUTES } from '@/constants/routes';
import { contactService, Invitation } from '@/features/contact/contact.service';
import { useTranslation } from '@/store/useLanguageStore';
import { useUIStore } from '@/store/useUIStore';
import { apiError } from '@/utils/download';
import { formatDate } from '@/utils/format';

/** Employers who invited the applicant from talent discovery, and the applicant's answer. */
export default function InvitationsPage() {
    const { t } = useTranslation();
    const { openApplyModal, isApplyModalOpen } = useUIStore();
    const [rows, setRows] = useState<Invitation[] | null>(null);
    const [allowing, setAllowing] = useState<Invitation | null>(null);
    const [shareCv, setShareCv] = useState(true);
    const [busyId, setBusyId] = useState<string | null>(null);

    // Reloads when the apply form closes, so that a new application shows at once.
    useEffect(() => {
        if (isApplyModalOpen) return;
        contactService.invitations().then(setRows).catch(e => {
            setRows(prev => prev ?? []);
            toast.error(apiError(e, t('contact.invitations.load_error')));
        });
    }, [isApplyModalOpen, t]);

    const answer = async (row: Invitation, action: 'allow_contact' | 'decline') => {
        const withCv = action === 'allow_contact' && shareCv;
        setBusyId(row.job_id);
        try {
            await contactService.answerInvitation(row.job_id, action, withCv);
            setRows(prev => (prev || []).map(r => r.job_id === row.job_id && r.company_id === row.company_id
                ? { ...r, response: action === 'allow_contact' ? 'contact_allowed' : 'declined', shared_cv: withCv } : r));
            toast.success(t('contact.invitations.sent'));
            setAllowing(null);
        } catch (e) {
            toast.error(apiError(e, t('contact.invitations.error')));
        } finally {
            setBusyId(null);
        }
    };

    return (
        <div className="space-y-6 pb-8">
            <header>
                <h1 className="text-2xl font-semibold text-text">{t('contact.invitations.title')}</h1>
                <p className="mt-1 max-w-prose text-sm text-text-muted">{t('contact.invitations.subtitle')}</p>
            </header>

            {rows === null ? (
                <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary-600" /></div>
            ) : rows.length === 0 ? (
                <div className="rounded-lg border border-border bg-surface px-6 py-16 text-center">
                    <MailOpen className="mx-auto h-8 w-8 text-text-subtle" />
                    <p className="mt-3 font-semibold text-text">{t('contact.invitations.empty')}</p>
                    <p className="mt-1 text-sm text-text-muted">{t('contact.invitations.empty_hint')}</p>
                </div>
            ) : (
                <ul className="space-y-4">
                    {rows.map(r => {
                        const isOpen = r.job_status === 'open';
                        const busy = busyId === r.job_id;
                        return (
                            <li key={`${r.company_id}-${r.job_id}`} className="rounded-lg border border-border bg-surface p-5 text-text">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        {r.job_status
                                            ? <Link href={ROUTES.PUBLIC_JOB_DETAIL(r.job_id)} target="_blank" className="font-semibold hover:text-primary-600">{r.job_title}</Link>
                                            : <p className="font-semibold">{r.job_title}</p>}
                                        <p className="text-sm text-text-muted"><Link href={ROUTES.PUBLIC_COMPANY_DETAIL(r.company_id)} target="_blank" className="hover:text-primary-600">{r.company_name}</Link></p>
                                    </div>
                                    <p className="text-sm text-text-muted">{t('contact.invitations.invited_on', { date: formatDate(r.invited_at) })}</p>
                                </div>
                                {r.message && <p className="mt-3 wrap-break-word whitespace-pre-line border-l-2 border-border pl-3 text-sm">{r.message}</p>}
                                <p className="mt-3 text-sm text-text-muted">
                                    {r.has_applied ? t('contact.invitations.applied')
                                        : r.response === 'contact_allowed' ? t(r.shared_cv ? 'contact.invitations.allowed_cv' : 'contact.invitations.allowed')
                                            : r.response === 'declined' ? t('contact.invitations.declined')
                                                : !isOpen ? t('contact.invitations.job_closed') : ''}
                                </p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {isOpen && !r.has_applied && <button type="button" onClick={() => openApplyModal(r.job_id, r.job_title || undefined)} className={btnPrimary}>{t('contact.invitations.apply')}</button>}
                                    {r.response !== 'contact_allowed' && <button type="button" disabled={busy} onClick={() => { setShareCv(true); setAllowing(r); }} className={btnSecondary}>{t('contact.invitations.allow')}</button>}
                                    {r.response !== 'declined' && (
                                        <button type="button" disabled={busy} onClick={() => answer(r, 'decline')} className={btnSecondary}>
                                            {t(r.response === 'contact_allowed' ? 'contact.invitations.withdraw' : 'contact.invitations.decline')}
                                        </button>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}

            {allowing && (
                <Dialog title={t('contact.invitations.allow_title')} subtitle={allowing.job_title} onClose={() => setAllowing(null)} footer={
                    <>
                        <button type="button" onClick={() => setAllowing(null)} className={btnSecondary}>{t('contact.common.cancel')}</button>
                        <button type="button" disabled={!!busyId} onClick={() => answer(allowing, 'allow_contact')} className={btnPrimary}>
                            {busyId && <Loader2 className="h-4 w-4 animate-spin" />} {t('contact.invitations.allow')}
                        </button>
                    </>
                }>
                    <p className="text-sm">{t('contact.invitations.allow_text', { company: allowing.company_name })}</p>
                    <label className="mt-4 flex items-center gap-2 text-sm">
                        <input type="checkbox" className="h-4 w-4 accent-primary-600" checked={shareCv} onChange={e => setShareCv(e.target.checked)} /> {t('contact.invitations.share_cv')}
                    </label>
                </Dialog>
            )}
        </div>
    );
}
