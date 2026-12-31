'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnPrimary, btnSecondary, btnSmall } from '@/components/ui/Dialog';
import { ROUTES } from '@/constants/routes';
import type { ActiveJobQuota } from '@/features/job/job.service';
import { workspaceService } from '@/features/workspace/workspace.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { UserRole } from '@/types';
import { apiError } from '@/utils/download';
import { formatDate } from '@/utils/format';

/** The plan has ended: some open jobs close in a few days unless it is renewed. The Owner chooses which stay. */
export default function JobLimitNotice({ quota, jobs, onChange }: {
    quota: ActiveJobQuota | null;
    jobs: { id: string; title: string; status?: string }[];
    onChange: () => void;
}) {
    const { t } = useTranslation();
    const isOwner = useAuthStore(s => s.user?.role) === UserRole.HR_OWNER;
    const [kept, setKept] = useState<string[] | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const grace = quota?.grace;
    if (!quota || !grace) return null;
    const open = jobs.filter(j => j.status === 'open');

    const save = async () => {
        setIsSaving(true);
        try {
            toast.success((await workspaceService.keepJobs(kept || [])).message);
            setKept(null);
            onChange();
        } catch (e) {
            toast.error(apiError(e, t('contact.limit.error')));
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning-500 bg-surface p-4 text-sm text-text">
            <div className="max-w-prose">
                <p className="font-semibold">{t('contact.limit.title', { count: quota.active_jobs - grace.limit, date: formatDate(grace.ends_at) })}</p>
                <p className="mt-1 text-text-muted">
                    {t('contact.limit.hint', { limit: grace.limit, open: quota.active_jobs })}{' '}
                    {isOwner ? grace.keep.length ? t('contact.limit.chosen', { count: grace.keep.length }) : t('contact.limit.newest') : t('contact.limit.ask_owner')}
                </p>
            </div>
            {isOwner && (
                <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => setKept(grace.keep.filter(id => open.some(j => j.id === id)))} className={btnSmall}>{t('contact.limit.choose')}</button>
                    <Link href={ROUTES.HR_BILLING} className={btnSmall}>{t('contact.limit.renew')}</Link>
                </div>
            )}
            {kept && (
                <Dialog
                    title={t('contact.limit.choose')}
                    subtitle={t('contact.limit.counter', { count: kept.length, limit: grace.limit })}
                    onClose={() => setKept(null)}
                    footer={<>
                        <button type="button" onClick={() => setKept(null)} className={btnSecondary}>{t('contact.common.cancel')}</button>
                        <button type="button" onClick={save} disabled={isSaving} className={btnPrimary}>{isSaving && <Loader2 className="h-4 w-4 animate-spin" />} {t('contact.limit.save')}</button>
                    </>}
                >
                    <ul className="divide-y divide-border">
                        {open.map(j => (
                            <li key={j.id}>
                                <label className="flex cursor-pointer items-start gap-3 py-2.5">
                                    <input type="checkbox" checked={kept.includes(j.id)} disabled={!kept.includes(j.id) && kept.length >= grace.limit}
                                        onChange={e => setKept(e.target.checked ? [...kept, j.id] : kept.filter(id => id !== j.id))} className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-primary-600" />
                                    <span className="wrap-break-word min-w-0">{j.title}</span>
                                </label>
                            </li>
                        ))}
                    </ul>
                </Dialog>
            )}
        </div>
    );
}
