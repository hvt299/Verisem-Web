'use client';

import { useEffect, useState } from 'react';
import { notFound, useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import PublicHeader from '@/components/layout/PublicHeader';
import PublicFooter from '@/components/layout/PublicFooter';
import ArticleView from '@/components/blog/ArticleView';
import EmptyState from '@/components/ui/EmptyState';
import { btnSecondary } from '@/components/ui/Dialog';
import { blogService } from '@/features/blog/blog.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';

export default function BlogPostPage() {
    const { slug } = useParams<{ slug: string }>();
    const { t } = useTranslation();
    const { isAuthenticated, user } = useAuthStore();
    const [isScrolled, setIsScrolled] = useState(false);
    const { data: post, error, isLoading, refetch } = useQuery({
        queryKey: ['blog-post', slug], queryFn: () => blogService.detail(decodeURIComponent(slug)), staleTime: 5 * 60 * 1000,
        retry: (count, e: any) => e.response?.status !== 404 && count < 2,
    });

    useEffect(() => {
        const onScroll = () => setIsScrolled(window.scrollY > 50);
        window.addEventListener('scroll', onScroll);
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    if ((error as any)?.response?.status === 404) notFound();
    return (
        <div className="flex min-h-screen flex-col bg-background font-sans">
            <PublicHeader isScrolled={isScrolled} isAuthenticated={isAuthenticated} user={user} />
            {post ? <ArticleView post={post} /> : isLoading ? (
                <main role="status" aria-label={t('blog.loading')} className="mx-auto w-full max-w-6xl flex-1 animate-pulse px-4 pt-32 sm:px-6 lg:px-8">
                    <div className="max-w-[44rem] space-y-4">
                        <div className="h-4 w-28 rounded bg-surface-sunken" /><div className="h-10 rounded bg-surface-sunken" /><div className="h-10 w-2/3 rounded bg-surface-sunken" />
                        <div className="h-72 rounded-xl bg-surface-sunken" /><div className="h-4 rounded bg-surface-sunken" /><div className="h-4 w-5/6 rounded bg-surface-sunken" />
                    </div>
                </main>
            ) : (
                <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-32">
                    <EmptyState art="article" title={t('blog.error_title')} description={t('blog.error_desc')} action={<button type="button" onClick={() => refetch()} className={btnSecondary}>{t('blog.retry')}</button>} />
                </main>
            )}
            <PublicFooter />
        </div>
    );
}
