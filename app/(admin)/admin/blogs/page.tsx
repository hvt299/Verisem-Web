'use client';

import { useState } from 'react';
import Link from 'next/link';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, MoreHorizontal, PenLine, Search } from 'lucide-react';
import { ACTION_LABELS, ALLOWED, useBlogActions, useGapText } from '@/components/admin/blog/useBlogActions';
import StateBadge from '@/components/admin/blog/StateBadge';
import OptionPicker from '@/components/pickers/OptionPicker';
import OnQueryParam from '@/components/shared/OnQueryParam';
import EmptyState from '@/components/ui/EmptyState';
import Menu from '@/components/ui/Menu';
import { btnPrimary, btnSecondary, btnSmall } from '@/components/ui/Dialog';
import { BLOG_CATEGORIES, BLOG_STATES, blogService, type BlogState } from '@/features/blog/blog.service';
import { ROUTES } from '@/constants/routes';
import { useDebounce } from '@/hooks/useDebounce';
import { useTranslation } from '@/store/useLanguageStore';
import { formatDate, formatDateTimeShort } from '@/utils/format';
import { cn } from '@/utils/utils';

const LIMIT = 20;

export default function AdminBlogsPage() {
    const { t } = useTranslation();
    const gapText = useGapText();
    const [state, setState] = useState<BlogState | ''>('');
    const [text, setText] = useState('');
    const [category, setCategory] = useState('');
    const [audience, setAudience] = useState('');
    const [page, setPage] = useState(1);
    const [chosen, setChosen] = useState<string[]>([]);
    const q = useDebounce(text.trim(), 300);
    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ['admin-blogs', state, q, category, audience, page],
        queryFn: () => blogService.adminList({ state, q, category, audience, page, limit: LIMIT }), placeholderData: keepPreviousData,
    });
    const { run, dialogs, menuOf, busy } = useBlogActions(() => setChosen([]));

    /** Any change of the list starts it over: page one, nothing selected. */
    const narrow = (change: () => void) => { change(); setPage(1); setChosen([]); };
    const rows = data?.data || [];
    const pages = Math.max(1, Math.ceil((data?.total || 0) / LIMIT));
    const picked = rows.filter(r => chosen.includes(r.id));
    // Only what every selected post allows.
    const bulk = (['publish', 'schedule', 'draft', 'archive', 'restore', 'delete'] as const).filter(a => picked.length > 0 && picked.every(p => ALLOWED[p.state].includes(a)));
    const total = data ? BLOG_STATES.reduce((sum, s) => sum + (s === 'deleted' ? 0 : data.counts[s]), 0) : 0;
    const allChosen = rows.length > 0 && picked.length === rows.length;

    return (
        <div className="space-y-5 pb-8">
            <OnQueryParam name="q" onValue={value => narrow(() => { setText(value); setState(''); })} />
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-text">{t('blog.admin.title')}</h1>
                    <p className="mt-1 text-sm text-text-muted">{t('blog.admin.subtitle')}</p>
                </div>
                <Link href={ROUTES.ADMIN_BLOG_NEW} className={btnPrimary}><PenLine className="h-4 w-4" /> {t('blog.admin.new')}</Link>
            </div>

            <div role="group" aria-label={t('blog.admin.states_label')} className="flex gap-6 overflow-x-auto border-b border-border">
                {(['', ...BLOG_STATES] as const).map(s => (
                    <button key={s} type="button" aria-pressed={state === s} onClick={() => narrow(() => setState(s))} className={cn('-mb-px flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 pb-2.5 pt-1 text-sm font-semibold transition-colors', state === s ? 'border-primary-600 text-text dark:border-primary-400' : 'border-transparent text-text-muted hover:text-text')}>
                        {t(`blog.admin.states.${s || 'all'}`)} <span className="font-medium tabular-nums text-text-muted">{data ? (s ? data.counts[s] : total) : ''}</span>
                    </button>
                ))}
            </div>

            <div className="flex flex-col gap-3 md:flex-row">
                <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
                    <input type="search" data-page-search value={text} onChange={e => narrow(() => setText(e.target.value))} aria-label={t('blog.admin.search')} placeholder={t('blog.admin.search')} className="h-11 w-full rounded-xl border border-input-border bg-input-bg pl-10 pr-3 text-sm text-text outline-none placeholder:text-text-subtle focus:border-primary-500" />
                </div>
                <OptionPicker label={t('blog.category')} placeholder={t('blog.all_categories')} value={category ? [category] : []} onChange={([value = '']) => narrow(() => setCategory(value))} groups={[{ options: BLOG_CATEGORIES.map(c => ({ value: c, label: t(`blog.categories.${c}`) })) }]} className="md:w-56" />
                <OptionPicker label={t('blog.admin.f_audience')} placeholder={t('blog.admin.all_audiences')} value={audience ? [audience] : []} onChange={([value = '']) => narrow(() => setAudience(value))} groups={[{ options: (['applicant', 'hr'] as const).map(a => ({ value: a, label: t(`blog.audience.${a}`) })) }]} className="md:w-48" />
            </div>

            {isLoading ? (
                <div role="status" aria-label={t('blog.loading')} className="animate-pulse space-y-px overflow-hidden rounded-xl border border-border">{[0, 1, 2, 3, 4, 5].map(n => <div key={n} className="h-18 bg-surface-sunken" />)}</div>
            ) : isError || !data ? (
                <EmptyState art="article" title={t('blog.error_title')} description={t('blog.error_desc')} action={<button type="button" onClick={() => refetch()} className={btnSecondary}>{t('blog.retry')}</button>} />
            ) : !rows.length ? (
                q || category || audience
                    ? <EmptyState art="search" title={t('blog.none_title')} description={t('blog.none_desc')} action={<button type="button" onClick={() => narrow(() => { setText(''); setCategory(''); setAudience(''); })} className={btnSecondary}>{t('blog.clear')}</button>} />
                    : <EmptyState art="article" title={t('blog.admin.empty_title')} description={t('blog.admin.empty_desc')} />
            ) : (
                <div className="rounded-xl border border-border bg-surface">
                    <div className="flex min-h-13 flex-wrap items-center gap-x-3 gap-y-2 border-b border-border px-4 py-2 text-sm">
                        <input type="checkbox" checked={allChosen} onChange={() => setChosen(allChosen ? [] : rows.map(r => r.id))} aria-label={t('blog.admin.select_all')} className="h-4 w-4 accent-primary-600" />
                        {picked.length > 0 ? (
                            <>
                                <span role="status" className="font-semibold text-text">{t('blog.admin.selected', { count: picked.length })}</span>
                                {bulk.map(action => <button key={action} type="button" disabled={busy} onClick={() => run(picked.map(p => p.id), action)} className={cn(btnSmall, action === 'delete' && 'text-error-600 dark:text-error-400')}>{t(`blog.admin.${ACTION_LABELS[action]}`)}</button>)}
                                <button type="button" onClick={() => setChosen([])} className="px-1 text-xs font-semibold text-text-muted hover:text-text">{t('blog.admin.unselect')}</button>
                            </>
                        ) : (
                            <div className="hidden flex-1 items-center gap-4 text-xs font-semibold text-text-muted md:flex">
                                <span className="flex-1">{t('blog.admin.col_post')}</span><span className="w-40">{t('blog.admin.col_state')}</span><span className="w-20 text-right">{t('blog.admin.col_views')}</span><span className="w-28 text-right">{t('blog.admin.col_updated')}</span><span className="w-9" />
                            </div>
                        )}
                    </div>
                    <ul className="divide-y divide-border">
                        {rows.map(post => (
                            <li key={post.id} className={cn('flex items-start gap-3 px-4 py-3.5 md:items-center', chosen.includes(post.id) && 'bg-primary-50/60 dark:bg-primary-500/10')}>
                                <input type="checkbox" checked={chosen.includes(post.id)} onChange={() => setChosen(c => c.includes(post.id) ? c.filter(x => x !== post.id) : [...c, post.id])} aria-label={t('blog.admin.select', { title: post.title })} className="mt-1 h-4 w-4 shrink-0 accent-primary-600 md:mt-0" />
                                <div className="flex min-w-0 flex-1 flex-col gap-2 md:flex-row md:items-center md:gap-4">
                                    <div className="min-w-0 flex-1">
                                        <p className="font-semibold leading-snug text-text">
                                            {post.state === 'deleted' ? post.title : <Link href={`${ROUTES.ADMIN_BLOGS}/${post.id}`} className="underline-offset-4 hover:underline">{post.title}</Link>}
                                            {post.is_featured && <span className="ml-2 whitespace-nowrap rounded-md bg-primary-50 px-1.5 py-0.5 align-middle text-xs font-semibold text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">{t('blog.admin.featured')}</span>}
                                        </p>
                                        <p className="mt-0.5 text-[13px] text-text-muted">{[post.category && t(`blog.categories.${post.category}`), post.target_audience === 'all' ? t('blog.admin.for_all') : t(`blog.audience.${post.target_audience}`)].filter(Boolean).join(' · ')}</p>
                                        {post.missing.length > 0 && post.state !== 'deleted' && <p className="mt-0.5 text-[13px] text-warning-700 dark:text-warning-400">{t('blog.admin.missing', { parts: gapText(post.missing) })}</p>}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-text-muted md:contents">
                                        <div className="md:w-40">
                                            <StateBadge state={post.state} />
                                            {post.state === 'scheduled' && post.published_at && <p className="mt-1 text-xs">{t('blog.admin.scheduled_for', { time: formatDateTimeShort(post.published_at) })}</p>}
                                        </div>
                                        <span className="tabular-nums md:w-20 md:text-right">{post.view_count.toLocaleString('vi-VN')}<span className="md:hidden"> {t('blog.admin.col_views').toLowerCase()}</span></span>
                                        <span className="tabular-nums md:w-28 md:text-right">{formatDate(post.updated_at)}</span>
                                    </div>
                                </div>
                                <Menu label={t('blog.admin.actions_for', { title: post.title })} align="end" groups={menuOf(post)} trigger={props => (
                                    <button type="button" {...props} aria-label={t('blog.admin.actions_for', { title: post.title })} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-hover hover:text-text"><MoreHorizontal className="h-4 w-4" /></button>
                                )} />
                            </li>
                        ))}
                    </ul>
                    {pages > 1 && (
                        <nav aria-label={t('blog.pages')} className="flex items-center justify-between gap-4 border-t border-border px-4 py-3 text-sm text-text-muted">
                            <button type="button" disabled={page <= 1} onClick={() => { setPage(page - 1); setChosen([]); }} className={btnSmall}><ChevronLeft className="h-4 w-4" /> {t('blog.newer')}</button>
                            <span className="tabular-nums">{page} / {pages}</span>
                            <button type="button" disabled={page >= pages} onClick={() => { setPage(page + 1); setChosen([]); }} className={btnSmall}>{t('blog.older')} <ChevronRight className="h-4 w-4" /></button>
                        </nav>
                    )}
                </div>
            )}
            {dialogs}
        </div>
    );
}
