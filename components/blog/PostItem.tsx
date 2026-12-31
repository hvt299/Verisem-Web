'use client';

import Link from 'next/link';
import type { BlogPost } from '@/features/blog/blog.service';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';
import { formatDate } from '@/utils/format';

export function PostMeta({ post, className = '' }: { post: BlogPost; className?: string }) {
    const { t } = useTranslation();
    return (
        <p className={`flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-text-muted ${className}`}>
            {post.published_at && <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>}
            <span>{t('blog.minutes', { count: post.reading_time_minutes })}</span>
        </p>
    );
}

/** One post in a list. The picture is there only when the post has one. */
export default function PostItem({ post, large = false }: { post: BlogPost; large?: boolean }) {
    const { t } = useTranslation();
    const Title = large ? 'h2' : 'h3';
    return (
        <article className={large && post.cover ? 'group relative grid gap-6 md:grid-cols-[1.15fr_1fr] md:items-center md:gap-10' : 'group relative flex items-start gap-5'}>
            {large && post.cover && <img src={post.cover.url} alt={post.cover.alt} className="aspect-3/2 w-full rounded-xl object-cover" />}
            <div className="min-w-0 flex-1">
                {post.category && <p className="text-[13px] font-semibold text-primary-600 dark:text-primary-400">{t(`blog.categories.${post.category}`)}</p>}
                <Title className={large ? 'mt-2 text-2xl font-bold leading-tight tracking-tight text-text sm:text-3xl' : 'mt-1 text-lg font-semibold leading-snug text-text'}>
                    <Link href={`${ROUTES.BLOG}/${post.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{post.title}</Link>
                </Title>
                {post.summary && <p className={`text-text-muted ${large ? 'mt-3 text-base leading-relaxed' : 'mt-1.5 line-clamp-2 text-[15px] leading-relaxed'}`}>{post.summary}</p>}
                <PostMeta post={post} className={large ? 'mt-4' : 'mt-2.5'} />
            </div>
            {!large && post.cover && <img src={post.cover.url} alt="" loading="lazy" className="h-20 w-28 shrink-0 rounded-lg object-cover sm:h-28 sm:w-42" />}
        </article>
    );
}
