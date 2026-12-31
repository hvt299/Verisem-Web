'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, Link2 } from 'lucide-react';
import toast from 'react-hot-toast';
import PostItem from '@/components/blog/PostItem';
import JobTile from '@/components/jobs/JobTile';
import { btnSecondary, btnSmall } from '@/components/ui/Dialog';
import { withHeadings, type BlogArticle } from '@/features/blog/blog.service';
import { jobService } from '@/features/job/job.service';
import { ROUTES } from '@/constants/routes';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { formatDate } from '@/utils/format';
import { cn } from '@/utils/utils';
import { UserRole } from '@/types';

type Heading = { id: string; text: string };

/** The heading the reader is under. */
function useCurrentHeading(headings: Heading[]) {
    const [current, setCurrent] = useState('');
    useEffect(() => {
        const observer = new IntersectionObserver(
            entries => entries.forEach(entry => { if (entry.isIntersecting) setCurrent(entry.target.id); }),
            { rootMargin: '-90px 0px -65% 0px' });
        headings.forEach(h => { const node = document.getElementById(h.id); if (node) observer.observe(node); });
        return () => observer.disconnect();
    }, [headings]);
    return current;
}

function Contents({ headings, current }: { headings: Heading[]; current?: string }) {
    return (
        <ol className="space-y-0.5 text-sm">
            {headings.map(h => (
                <li key={h.id}>
                    <a href={`#${h.id}`} aria-current={current === h.id ? 'location' : undefined} className={cn('block rounded-md px-2.5 py-1.5 leading-snug transition-colors', current === h.id ? 'bg-primary-50 font-semibold text-primary-700 dark:bg-primary-950 dark:text-primary-300' : 'text-text-muted hover:text-text')}>{h.text}</a>
                </li>
            ))}
        </ol>
    );
}

/** The next step after reading: jobs that mention a tag of the article, else the newest ones. */
function JobsAfter({ tags }: { tags: string[] }) {
    const { t } = useTranslation();
    const { data } = useQuery({
        queryKey: ['blog-jobs', tags.slice(0, 3)],
        queryFn: async () => {
            // Nobody can apply to a closed job, so those are not worth suggesting.
            const open = async (q?: string) => (await jobService.getPublicJobs({ q, page_size: 50 })).items.filter(job => !job.deadline || new Date(job.deadline) > new Date()).slice(0, 3);
            for (const tag of tags.slice(0, 3)) {
                const jobs = await open(tag);
                if (jobs.length) return { tag, jobs };
            }
            return { tag: null, jobs: await open() };
        },
        staleTime: 5 * 60 * 1000,
    });
    if (!data?.jobs.length) return null;
    return (
        <section aria-labelledby="blog-jobs">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <h2 id="blog-jobs" className="text-xl font-bold tracking-tight text-text">{data.tag ? t('blog.jobs_about', { tag: data.tag }) : t('blog.jobs_new')}</h2>
                <Link href={data.tag ? `${ROUTES.PUBLIC_JOBS}?keyword=${encodeURIComponent(data.tag)}` : ROUTES.PUBLIC_JOBS} className="text-sm font-semibold text-primary-600 underline-offset-4 hover:underline dark:text-primary-400">{t('blog.jobs_all')}</Link>
            </div>
            <div className="grid gap-4 md:grid-cols-3">{data.jobs.map(job => <JobTile key={job.id} job={job} />)}</div>
        </section>
    );
}

function HrAfter() {
    const { t } = useTranslation();
    const role = useAuthStore(s => s.user?.role);
    const isHr = role === UserRole.HR_OWNER || role === UserRole.HR_MEMBER;
    return (
        <section className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <h2 className="text-lg font-bold tracking-tight text-text">{t('blog.hr_title')}</h2>
                <p className="mt-1 max-w-xl text-[15px] leading-relaxed text-text-muted">{t('blog.hr_desc')}</p>
            </div>
            <Link href={isHr ? ROUTES.HR_JOB_CREATE : ROUTES.FEATURES} className={`${btnSecondary} shrink-0`}>{t(isHr ? 'blog.hr_post' : 'blog.hr_see')}</Link>
        </section>
    );
}

/** The article as readers see it. The admin preview renders this same component. */
export default function ArticleView({ post }: { post: BlogArticle }) {
    const { t } = useTranslation();
    const { html, headings } = useMemo(() => withHeadings(post.content_html), [post.content_html]);
    const current = useCurrentHeading(headings);
    const hasContents = headings.length > 2;

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(`${window.location.origin}${ROUTES.BLOG}/${post.slug}`);
            toast.success(t('blog.link_copied'));
        } catch {
            toast.error(t('blog.link_error'));
        }
    };

    return (
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-20 pt-26 sm:px-6 md:pt-30 lg:px-8">
            <Link href={ROUTES.BLOG} className="inline-flex items-center gap-1 text-sm font-semibold text-text-muted transition-colors hover:text-text"><ChevronLeft className="h-4 w-4" /> {t('blog.title')}</Link>

            <div className={cn('mt-6 grid gap-x-14', hasContents && 'lg:grid-cols-[minmax(0,1fr)_15rem]')}>
                <article className="min-w-0 max-w-[44rem]">
                    <header>
                        {post.category && <Link href={`${ROUTES.BLOG}?category=${post.category}`} className="text-sm font-semibold text-primary-600 underline-offset-4 hover:underline dark:text-primary-400">{t(`blog.categories.${post.category}`)}</Link>}
                        <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight text-text sm:text-4xl">{post.title}</h1>
                        {post.summary && <p className="mt-4 text-lg leading-relaxed text-text-muted">{post.summary}</p>}
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-y border-border py-3">
                            <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-text-muted">
                                <span className="font-semibold text-text">{post.author.name}{post.author.role && <span className="font-normal text-text-muted">, {post.author.role}</span>}</span>
                                {post.published_at && <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>}
                                <span>{t('blog.minutes', { count: post.reading_time_minutes })}</span>
                            </p>
                            <button type="button" onClick={copyLink} className={btnSmall}><Link2 className="h-3.5 w-3.5" /> {t('blog.copy_link')}</button>
                        </div>
                    </header>

                    {post.cover && (
                        <figure className="mt-8">
                            <img src={post.cover.url} alt={post.cover.alt} className="aspect-16/9 w-full rounded-xl object-cover" />
                            {post.cover.credit && <figcaption className="mt-2 text-[13px] text-text-muted">{t('blog.photo_by', { name: post.cover.credit })}</figcaption>}
                        </figure>
                    )}

                    {post.key_takeaways.length > 0 && (
                        <section aria-labelledby="blog-points" className="mt-8 rounded-xl bg-surface-sunken p-5 sm:p-6">
                            <h2 id="blog-points" className="text-base font-semibold text-text">{t('blog.key_points')}</h2>
                            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-text marker:text-text-subtle">
                                {post.key_takeaways.map(point => <li key={point}>{point}</li>)}
                            </ul>
                        </section>
                    )}

                    {hasContents && (
                        <details className="mt-6 rounded-xl border border-border p-4 lg:hidden">
                            <summary className="cursor-pointer text-sm font-semibold text-text">{t('blog.contents')}</summary>
                            <div className="mt-3"><Contents headings={headings} /></div>
                        </details>
                    )}

                    <div className="blog-content mt-8" dangerouslySetInnerHTML={{ __html: html }} />

                    {post.tags.length > 0 && (
                        <ul aria-label={t('blog.tags')} className="mt-10 flex flex-wrap gap-2">
                            {post.tags.map(tag => <li key={tag}><Link href={`${ROUTES.BLOG}?tag=${encodeURIComponent(tag)}`} className="block rounded-md border border-border px-2.5 py-1 text-sm text-text-muted transition-colors hover:border-border-hover hover:text-text">{tag}</Link></li>)}
                        </ul>
                    )}
                    {post.author.bio && <p className="mt-8 border-t border-border pt-6 text-[15px] leading-relaxed text-text-muted"><span className="font-semibold text-text">{post.author.name}.</span> {post.author.bio}</p>}
                </article>

                {hasContents && (
                    <nav aria-label={t('blog.contents')} className="hidden lg:block">
                        <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto">
                            <p className="mb-2 px-2.5 text-sm font-semibold text-text">{t('blog.contents')}</p>
                            <Contents headings={headings} current={current} />
                        </div>
                    </nav>
                )}
            </div>

            <div className="mt-16 space-y-14 border-t border-border pt-12">
                {!!post.related?.length && (
                    <section aria-labelledby="blog-related">
                        <h2 id="blog-related" className="text-xl font-bold tracking-tight text-text">{t('blog.related')}</h2>
                        <div className="mt-2 divide-y divide-border">{post.related.map(p => <div key={p.id} className="py-6"><PostItem post={p} /></div>)}</div>
                    </section>
                )}
                {post.target_audience === 'hr' ? <HrAfter /> : <JobsAfter tags={post.tags} />}
            </div>
        </main>
    );
}
