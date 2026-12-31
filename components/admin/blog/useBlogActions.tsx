'use client';

import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Archive, CalendarClock, Eye, FilePen, Globe, RotateCcw, Send, Trash2, Undo2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnDanger, btnPrimary, btnSecondary, inputClass, labelClass } from '@/components/ui/Dialog';
import type { MenuGroup } from '@/components/ui/Menu';
import { blogService, type AdminBlogPost, type BlogAction, type BlogActionResult, type BlogGap, type BlogState } from '@/features/blog/blog.service';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';

export const useGapText = () => {
    const { t } = useTranslation();
    return (gaps: BlogGap[]) => gaps.map(g => t(`blog.admin.gaps.${g}`)).join(', ');
};

/** What can be done with a post in each state. Used by one row, the bulk bar and the editor. */
export const ALLOWED: Record<BlogState, (BlogAction | 'schedule')[]> = {
    draft: ['publish', 'schedule', 'archive', 'delete'],
    scheduled: ['publish', 'schedule', 'draft', 'archive', 'delete'],
    published: ['draft', 'archive', 'delete'],
    archived: ['publish', 'schedule', 'draft', 'delete'],
    deleted: ['restore'],
};
export const ACTION_ICONS = { publish: Send, schedule: CalendarClock, draft: Undo2, archive: Archive, delete: Trash2, restore: RotateCcw } as const;
export const ACTION_LABELS = { publish: 'publish', schedule: 'schedule', draft: 'to_draft', archive: 'archive', delete: 'delete', restore: 'restore' } as const;

const localInput = (date: Date) => new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);

function ScheduleDialog({ initial, onSave, onClose, busy }: { initial?: string | null; onSave: (at: string) => void; onClose: () => void; busy: boolean }) {
    const { t } = useTranslation();
    const [value, setValue] = useState(() => {
        if (initial) return localInput(new Date(initial));
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(9, 0, 0, 0);
        return localInput(tomorrow);
    });
    const [isPast, setIsPast] = useState(false);
    const save = () => {
        const at = new Date(value);
        if (!(at.getTime() > Date.now())) return setIsPast(true);
        onSave(at.toISOString());
    };
    return (
        <Dialog title={t('blog.admin.schedule_title')} onClose={onClose} footer={<>
            <button type="button" onClick={onClose} className={btnSecondary}>{t('blog.admin.cancel')}</button>
            <button type="button" onClick={save} disabled={busy} className={btnPrimary}>{t('blog.admin.schedule_save')}</button>
        </>}>
            <p className="mb-4 text-sm leading-6 text-text-muted">{t('blog.admin.schedule_desc')}</p>
            <label htmlFor="blog-at" className={labelClass}>{t('blog.admin.schedule_at')}</label>
            <input id="blog-at" type="datetime-local" autoFocus value={value} onChange={e => { setValue(e.target.value); setIsPast(false); }} aria-invalid={isPast} aria-describedby={isPast ? 'blog-at-error' : undefined} className={`${inputClass} dark:scheme-dark`} />
            {isPast && <p id="blog-at-error" role="alert" className="mt-1.5 text-sm text-error-600 dark:text-error-400">{t('blog.admin.schedule_past')}</p>}
        </Dialog>
    );
}

/** Publish, schedule, archive, delete and restore, with the dialogs they need. */
export function useBlogActions(onDone: (action: BlogAction) => void) {
    const { t } = useTranslation();
    const gapText = useGapText();
    const queryClient = useQueryClient();
    const [asking, setAsking] = useState<{ action: 'delete' | 'schedule'; ids: string[]; at?: string | null } | null>(null);
    const [skipped, setSkipped] = useState<BlogActionResult['skipped']>([]);
    const [busy, setBusy] = useState(false);

    const send = async (ids: string[], action: BlogAction, at?: string) => {
        setBusy(true);
        try {
            const result = await blogService.act(ids, action, at);
            if (result.done.length) toast.success(t(`blog.admin.done.${at ? 'schedule' : action}`, { count: result.done.length }));
            setSkipped(result.skipped);
            queryClient.invalidateQueries({ queryKey: ['blog-list'] });
            queryClient.invalidateQueries({ queryKey: ['blog-post'] });
            queryClient.invalidateQueries({ queryKey: ['admin-blogs'] });
            onDone(action);
        } catch (error: any) {
            const detail = error.response?.data?.detail;
            toast.error(typeof detail === 'string' ? detail : t('blog.admin.error'));
        } finally {
            setBusy(false);
            setAsking(null);
        }
    };
    const run = (ids: string[], action: BlogAction | 'schedule', at?: string | null) => {
        if (action === 'delete' || action === 'schedule') setAsking({ action, ids, at });
        else send(ids, action);
    };

    const dialogs = (
        <>
            {asking?.action === 'schedule' && <ScheduleDialog initial={asking.at} busy={busy} onClose={() => setAsking(null)} onSave={at => send(asking.ids, 'publish', at)} />}
            {asking?.action === 'delete' && (
                <Dialog title={t('blog.admin.delete_title', { count: asking.ids.length })} onClose={() => setAsking(null)} footer={<>
                    <button type="button" autoFocus onClick={() => setAsking(null)} className={btnSecondary}>{t('blog.admin.cancel')}</button>
                    <button type="button" onClick={() => send(asking.ids, 'delete')} disabled={busy} className={btnDanger}>{t('blog.admin.delete')}</button>
                </>}><p className="text-sm leading-6 text-text-muted">{t('blog.admin.delete_desc')}</p></Dialog>
            )}
            {skipped.length > 0 && (
                <Dialog title={t('blog.admin.skipped_title', { count: skipped.length })} subtitle={t('blog.admin.skipped_desc')} onClose={() => setSkipped([])} footer={<button type="button" autoFocus onClick={() => setSkipped([])} className={btnSecondary}>{t('blog.admin.close')}</button>}>
                    <ul className="divide-y divide-border">
                        {skipped.map(post => (
                            <li key={post.id} className="py-3 first:pt-0 last:pb-0">
                                <p className="text-sm font-semibold text-text">{post.title}</p>
                                <p className="mt-0.5 text-sm text-text-muted">{post.missing.length ? t('blog.admin.missing', { parts: gapText(post.missing) }) : t('blog.admin.skipped_other')}</p>
                            </li>
                        ))}
                    </ul>
                </Dialog>
            )}
        </>
    );

    /** The menu of one post. `skip`: actions that already have a button next to the menu. */
    const menuOf = (post: Pick<AdminBlogPost, 'id' | 'slug' | 'state' | 'published_at'>, skip: string[] = []): MenuGroup[] => {
        const allowed = ALLOWED[post.state].filter(a => !skip.includes(a));
        const item = (action: BlogAction | 'schedule') => allowed.includes(action) && {
            label: t(`blog.admin.${action === 'schedule' && post.state === 'scheduled' ? 'reschedule' : ACTION_LABELS[action]}`), icon: ACTION_ICONS[action], danger: action === 'delete',
            onSelect: () => run([post.id], action, post.state === 'scheduled' ? post.published_at : null),
        };
        return [
            [
                !skip.includes('edit') && post.state !== 'deleted' && { label: t('blog.admin.edit'), icon: FilePen, href: `${ROUTES.ADMIN_BLOGS}/${post.id}` },
                !skip.includes('preview') && { label: t('blog.admin.preview'), icon: Eye, onSelect: () => { window.open(`${ROUTES.ADMIN_BLOGS}/${post.id}/preview`, '_blank'); } },
                post.state === 'published' && { label: t('blog.admin.view'), icon: Globe, onSelect: () => { window.open(`${ROUTES.BLOG}/${post.slug}`, '_blank'); } },
            ],
            [item('publish'), item('schedule'), item('draft'), item('archive'), item('restore')],
            [item('delete')],
        ];
    };

    return { run, dialogs, menuOf, busy };
}
