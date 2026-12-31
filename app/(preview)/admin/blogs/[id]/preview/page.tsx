'use client';

import { use } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import ArticleView from '@/components/blog/ArticleView';
import PublicFooter from '@/components/layout/PublicFooter';
import PublicHeader from '@/components/layout/PublicHeader';
import EmptyState from '@/components/ui/EmptyState';
import PageLoader from '@/components/ui/PageLoader';
import { btnSecondary, btnSmall } from '@/components/ui/Dialog';
import { blogService } from '@/features/blog/blog.service';
import { ROUTES } from '@/constants/routes';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';

/** The saved text in the real article page. Outside the admin layout so that widths are the reader's. */
export default function BlogPreviewPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { t } = useTranslation();
    const { isAuthenticated, user } = useAuthStore();
    const { data: post, isError } = useQuery({ queryKey: ['admin-blog-preview', id], queryFn: () => blogService.adminGet(id), gcTime: 0, refetchOnWindowFocus: 'always' });
    if (isError) return <main className="mx-auto max-w-3xl px-4 py-24"><EmptyState art="article" title={t('blog.admin.load_error')} description={t('blog.admin.load_error_desc')} action={<Link href={ROUTES.ADMIN_BLOGS} className={btnSecondary}>{t('blog.admin.back')}</Link>} /></main>;
    if (!post) return <PageLoader label={t('blog.loading')} />;
    return (
        <div className="flex min-h-screen flex-col bg-background pb-14 font-sans">
            <PublicHeader isScrolled={false} isAuthenticated={isAuthenticated} user={user} />
            <ArticleView post={post} />
            <PublicFooter />
            <div className="fixed inset-x-0 bottom-0 z-50 flex min-h-14 items-center justify-center gap-4 border-t border-border bg-surface px-4 text-sm text-text">
                <p>{t('blog.admin.preview_bar', { state: t(`blog.admin.states.${post.state}`).toLowerCase() })}</p>
                <Link href={`${ROUTES.ADMIN_BLOGS}/${id}`} className={btnSmall}>{t('blog.admin.preview_edit')}</Link>
            </div>
        </div>
    );
}
