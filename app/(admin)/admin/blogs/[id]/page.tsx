'use client';

import { use } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import BlogEditor from '@/components/admin/blog/BlogEditor';
import EmptyState from '@/components/ui/EmptyState';
import PageLoader from '@/components/ui/PageLoader';
import { btnSecondary } from '@/components/ui/Dialog';
import { blogService } from '@/features/blog/blog.service';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';

export default function AdminEditBlogPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { t } = useTranslation();
    // Always fresh: the editor starts from what the server has now.
    const { data, isError } = useQuery({ queryKey: ['admin-blog', id], queryFn: () => blogService.adminGet(id), gcTime: 0, staleTime: Infinity, refetchOnWindowFocus: false, retry: 1 });
    if (isError) return <EmptyState art="article" title={t('blog.admin.load_error')} description={t('blog.admin.load_error_desc')} action={<Link href={ROUTES.ADMIN_BLOGS} className={btnSecondary}>{t('blog.admin.back')}</Link>} />;
    return data ? <BlogEditor key={data.id} initial={data} /> : <PageLoader label={t('blog.loading')} />;
}
