'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import PublicHeader from '@/components/layout/PublicHeader';
import PublicFooter from '@/components/layout/PublicFooter';
import PageHero from '@/components/layout/PageHero';
import PostItem from '@/components/blog/PostItem';
import OptionPicker from '@/components/pickers/OptionPicker';
import EmptyState from '@/components/ui/EmptyState';
import { btnSecondary, btnSmall } from '@/components/ui/Dialog';
import { BLOG_CATEGORIES, blogService } from '@/features/blog/blog.service';
import { ROUTES } from '@/constants/routes';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';

const LIMIT = 10;

function BlogList() {
    const { t } = useTranslation();
    const router = useRouter();
    const params = useSearchParams();
    const top = useRef<HTMLDivElement>(null);
    const get = (key: string) => params.get(key) || '';
    // `keyword`: links shared before the search moved to the server.
    const query = { q: get('q') || get('keyword'), audience: get('audience'), category: get('category'), tag: get('tag'), sort: get('sort') };
    const page = Math.max(1, Number(get('page')) || 1);
    const [text, setText] = useState(query.q);
    const [shownQ, setShownQ] = useState(query.q);
    if (shownQ !== query.q) { setShownQ(query.q); setText(query.q); }  // back button, "clear"

    const { data, isLoading, isError, isPlaceholderData, refetch } = useQuery({
        queryKey: ['blog-list', query, page], queryFn: () => blogService.list({ ...query, page, limit: LIMIT }), placeholderData: keepPreviousData, staleTime: 60 * 1000,
    });

    const go = (changes: Partial<typeof query> & { page?: number }) => {
        const next = new URLSearchParams(Object.entries({ ...query, page: 1, ...changes }).filter(([key, v]) => v && !(key === 'page' && v === 1)).map(([key, v]) => [key, String(v)]));
        router.push(next.size ? `${ROUTES.BLOG}?${next}` : ROUTES.BLOG, { scroll: false });
    };
    const turn = (to: number) => { go({ page: to }); top.current?.scrollIntoView({ block: 'start' }); };

    const narrowed = !!(query.q || query.category || query.tag);
    const pages = Math.ceil((data?.total || 0) / LIMIT);
    const categories = BLOG_CATEGORIES.filter(c => data?.categories[c] || c === query.category);

    return (
        <>
            <PageHero title={t('blog.title')} description={t('blog.subtitle')}>
                <form role="search" onSubmit={e => { e.preventDefault(); go({ q: text.trim() }); }} className="flex max-w-xl gap-2">
                    <div className="relative flex-1">
                        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
                        <input type="search" value={text} onChange={e => setText(e.target.value)} maxLength={100} aria-label={t('blog.search')} placeholder={t('blog.search')} className="h-11 w-full rounded-lg border border-border bg-surface pl-10 pr-3 text-[15px] text-text outline-none placeholder:text-text-subtle focus:border-primary-500" />
                    </div>
                    <button type="submit" className="h-11 rounded-lg bg-button-primary-bg px-5 text-sm font-semibold text-button-primary-text transition-colors hover:bg-button-primary-hover">{t('blog.search_btn')}</button>
                </form>
            </PageHero>

            <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-20 pt-8 sm:px-6 lg:px-8">
                <div ref={top} className="flex scroll-mt-24 flex-wrap items-center gap-2">
                    <div role="group" aria-label={t('blog.audience_label')} className="flex rounded-lg border border-border bg-surface p-1">
                        {['', 'applicant', 'hr'].map(value => (
                            <button key={value} type="button" aria-pressed={query.audience === value} onClick={() => go({ audience: value, category: '', tag: '' })} className={cn('whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-semibold transition-colors', query.audience === value ? 'bg-primary-50 text-primary-700 dark:bg-primary-950 dark:text-primary-300' : 'text-text-muted hover:text-text')}>{t(`blog.audience.${value || 'all'}`)}</button>
                        ))}
                    </div>
                    <OptionPicker label={t('blog.category')} placeholder={t('blog.all_categories')} value={query.category ? [query.category] : []} onChange={([value = '']) => go({ category: value })} groups={[{ options: categories.map(c => ({ value: c, label: t(`blog.categories.${c}`) })) }]} className="min-h-10.5 w-auto rounded-lg sm:min-w-48" />
                    <OptionPicker label={t('blog.sort')} placeholder={t('blog.sort_latest')} value={query.sort ? [query.sort] : []} onChange={([value = '']) => go({ sort: value })} groups={[{ options: [{ value: 'popular', label: t('blog.sort_popular') }] }]} className="min-h-10.5 w-auto rounded-lg" />
                    {query.tag && <button type="button" onClick={() => go({ tag: '' })} className={btnSmall}>{t('blog.tag', { tag: query.tag })} <X className="h-3.5 w-3.5" aria-label={t('blog.remove')} /></button>}
                </div>

                {isLoading ? (
                    <div role="status" aria-label={t('blog.loading')} className="mt-8 animate-pulse space-y-8">{[0, 1, 2, 3].map(n => <div key={n} className="space-y-3"><div className="h-4 w-24 rounded bg-surface-sunken" /><div className="h-6 w-2/3 rounded bg-surface-sunken" /><div className="h-4 rounded bg-surface-sunken" /></div>)}</div>
                ) : isError || !data ? (
                    <EmptyState className="mt-8" art="article" title={t('blog.error_title')} description={t('blog.error_desc')} action={<button type="button" onClick={() => refetch()} className={btnSecondary}>{t('blog.retry')}</button>} />
                ) : !data.total && !data.featured ? (
                    <EmptyState className="mt-8" art={narrowed ? 'search' : 'article'} title={t(narrowed ? 'blog.none_title' : 'blog.empty_title')} description={t(narrowed ? 'blog.none_desc' : 'blog.empty_desc')} action={narrowed && <button type="button" onClick={() => go({ q: '', category: '', tag: '' })} className={btnSecondary}>{t('blog.clear')}</button>} />
                ) : (
                    <div className={cn('transition-opacity', isPlaceholderData && 'opacity-60')}>
                        {data.featured && <div className="border-b border-border py-10"><PostItem post={data.featured} large /></div>}
                        {narrowed && <p role="status" className="mt-6 text-sm text-text-muted">{t('blog.found', { count: data.total })}</p>}
                        <div className="divide-y divide-border">{data.data.map(post => <div key={post.id} className="py-7"><PostItem post={post} /></div>)}</div>
                        {pages > 1 && (
                            <nav aria-label={t('blog.pages')} className="flex items-center justify-between gap-4 border-t border-border pt-6 text-sm text-text-muted">
                                <button type="button" disabled={page <= 1} onClick={() => turn(page - 1)} className={btnSmall}><ChevronLeft className="h-4 w-4" /> {t('blog.newer')}</button>
                                <span className="tabular-nums">{page} / {pages}</span>
                                <button type="button" disabled={page >= pages} onClick={() => turn(page + 1)} className={btnSmall}>{t('blog.older')} <ChevronRight className="h-4 w-4" /></button>
                            </nav>
                        )}
                    </div>
                )}
            </main>
        </>
    );
}

export default function BlogPage() {
    const { isAuthenticated, user } = useAuthStore();
    const [isScrolled, setIsScrolled] = useState(false);
    useEffect(() => {
        const onScroll = () => setIsScrolled(window.scrollY > 50);
        window.addEventListener('scroll', onScroll);
        return () => window.removeEventListener('scroll', onScroll);
    }, []);
    return (
        <div className="flex min-h-screen flex-col bg-background font-sans">
            <PublicHeader isScrolled={isScrolled} isAuthenticated={isAuthenticated} user={user} />
            <Suspense fallback={<div className="flex-1" />}><BlogList /></Suspense>
            <PublicFooter />
        </div>
    );
}
