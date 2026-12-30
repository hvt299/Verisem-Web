'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { btnSmall } from '@/components/ui/Dialog';
import { WaitingInvitation, workspaceService } from '@/features/workspace/workspace.service';
import { INVITATIONS_KEY } from '@/features/workspace/useWorkspace';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';
import { formatDateTimeShort } from '@/utils/format';

/** Invitations nobody has answered yet; the Owner sends them again or takes them back. */
export default function WaitingInvitations() {
    const { t } = useTranslation();
    const client = useQueryClient();
    const { data: rows = [], isError } = useQuery({ queryKey: INVITATIONS_KEY, queryFn: workspaceService.invitations });
    const [busyId, setBusyId] = useState<string | null>(null);

    const run = async (id: string, action: (id: string) => Promise<{ message: string }>) => {
        setBusyId(id);
        try {
            toast.success((await action(id)).message);
        } catch (e) {
            toast.error(apiError(e, t('contact.waiting_invites.error')));
        } finally {
            await client.invalidateQueries({ queryKey: INVITATIONS_KEY });
            setBusyId(null);
        }
    };
    const revoke = (row: WaitingInvitation) => {
        if (window.confirm(t('contact.waiting_invites.revoke_confirm', { email: row.email }))) run(row.id, workspaceService.revokeInvitation);
    };

    if (isError) return <p className="text-sm text-text-muted">{t('contact.waiting_invites.load_error')}</p>;
    if (!rows.length) return null;
    return (
        <section className="rounded-lg border border-border bg-surface p-5 text-text">
            <h3 className="text-base font-semibold">{t('contact.waiting_invites.title', { count: rows.length })}</h3>
            <ul className="mt-3 divide-y divide-border">
                {rows.map(row => (
                    <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{row.email}</p>
                            <p className="text-sm text-text-muted">
                                {t('contact.waiting_invites.sent', { date: formatDateTimeShort(row.sent_at) })}{row.times_sent > 1 ? `, ${t('contact.waiting_invites.times', { count: row.times_sent })}` : ''}.{' '}
                                {row.expired ? <span className="text-warning-700 dark:text-warning-500">{t('contact.waiting_invites.expired')}</span> : t('contact.waiting_invites.expires', { date: formatDateTimeShort(row.expires_at) })}
                            </p>
                        </div>
                        <div className="flex shrink-0 gap-2">
                            <button type="button" disabled={busyId === row.id} onClick={() => run(row.id, workspaceService.resendInvitation)} className={btnSmall}>{t('contact.waiting_invites.resend')}</button>
                            <button type="button" disabled={busyId === row.id} onClick={() => revoke(row)} className={btnSmall}>{t('contact.waiting_invites.revoke')}</button>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}
