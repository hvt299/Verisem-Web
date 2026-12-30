import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import type { BlogPost } from '@/features/blog/blog.service';
import { pageMetadata, plainText, publicData } from '@/lib/public-pages';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const post = (await publicData<{ data: BlogPost }>(`/system/blogs/${encodeURIComponent((await params).slug)}?track=false`))?.data;
    if (!post) return {};
    return pageMetadata({
        title: post.title,
        description: plainText(post.summary || post.content_html),
        path: `/blog/${post.slug}`,
        image: post.banner_url || post.thumbnail_url,
        type: 'article',
    });
}

export default function BlogPostLayout({ children }: { children: ReactNode }) {
    return children;
}
