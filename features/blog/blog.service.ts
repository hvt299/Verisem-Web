import apiClient from '@/lib/api-client';
import { fold } from '@/utils/fold';

export const BLOG_CATEGORIES = ['interview', 'cv_writing', 'career_path', 'hr_corner', 'ai_tech', 'market_insights'] as const;
export type BlogCategory = typeof BLOG_CATEGORIES[number];
export type BlogAudience = 'all' | 'applicant' | 'hr';
export const BLOG_STATES = ['draft', 'scheduled', 'published', 'archived', 'deleted'] as const;
export type BlogState = typeof BLOG_STATES[number];

export interface BlogCover { url: string; alt: string; credit: string }
export interface BlogAuthor { name: string; role: string; bio: string }

/** Empty parts stay empty: the pages leave them out, nothing is filled in for the editor. */
export interface BlogPost {
    id: string;
    slug: string;
    title: string;
    category: BlogCategory | null;
    target_audience: BlogAudience;
    summary: string;
    tags: string[];
    key_takeaways: string[];
    cover: BlogCover | null;
    author: BlogAuthor;
    is_featured: boolean;
    reading_time_minutes: number;
    view_count: number;
    published_at: string | null;
    created_at: string;
    updated_at: string;
}
export interface BlogArticle extends BlogPost { content_html: string; related?: BlogPost[] }
export interface BlogPage { data: BlogPost[]; total: number; page: number; limit: number; featured: BlogPost | null; categories: Partial<Record<BlogCategory, number>> }

/** What a post still needs before it can be published. */
export type BlogGap = 'title' | 'category' | 'summary' | 'content' | 'cover' | 'cover_alt';
export interface AdminBlogPost extends BlogPost { state: BlogState; missing: BlogGap[] }
export interface AdminArticle extends AdminBlogPost { content_html: string; slug_locked: boolean }
export type BlogSave = Partial<Pick<BlogArticle, 'title' | 'slug' | 'category' | 'target_audience' | 'summary' | 'content_html' | 'cover' | 'tags' | 'key_takeaways' | 'author' | 'is_featured'>>;
export type BlogAction = 'publish' | 'draft' | 'archive' | 'delete' | 'restore';
export interface BlogActionResult { done: string[]; skipped: { id: string; title: string; missing: BlogGap[] }[] }

const clean = (params: object) => Object.fromEntries(Object.entries(params).filter(([, v]) => v));

export const blogService = {
    list: async (params: { q?: string; category?: string; audience?: string; tag?: string; sort?: string; page?: number; limit?: number }): Promise<BlogPage> =>
        (await apiClient.get('/system/blogs', { params: clean(params) })).data,
    detail: async (slug: string): Promise<BlogArticle> => (await apiClient.get(`/system/blogs/${encodeURIComponent(slug)}`)).data.data,

    adminList: async (params: { state?: string; q?: string; category?: string; audience?: string; page?: number; limit?: number }): Promise<Omit<BlogPage, 'data'> & { data: AdminBlogPost[]; counts: Record<BlogState, number> }> =>
        (await apiClient.get('/admin/blogs', { params: clean(params) })).data,
    adminGet: async (id: string): Promise<AdminArticle> => (await apiClient.get(`/admin/blogs/${id}`)).data.data,
    create: async (body: BlogSave): Promise<AdminArticle> => (await apiClient.post('/admin/blogs', body)).data.data,
    update: async (id: string, body: BlogSave): Promise<AdminArticle> => (await apiClient.patch(`/admin/blogs/${id}`, body)).data.data,
    act: async (ids: string[], action: BlogAction, at?: string): Promise<BlogActionResult> => (await apiClient.post('/admin/blogs/actions', { ids, action, at })).data,
    uploadImage: async (file: File): Promise<string> => {
        const body = new FormData();
        body.append('file', file);
        return (await apiClient.post('/admin/blogs/upload-image', body, { headers: { 'Content-Type': 'multipart/form-data' } })).data.url;
    },
};

/** Same rule as the server. */
export const slugify = (text: string) => fold(text).replace(/[^a-z0-9\s-]/g, '').replace(/[\s-]+/g, '-').replace(/^-|-$/g, '');

const textOf = (html: string) => html.replace(/<[^>]+>|&nbsp;/g, ' ').trim();

export const gapsOf = (post: Pick<BlogArticle, 'title' | 'category' | 'summary' | 'content_html' | 'cover'>): BlogGap[] => ([
    ['title', post.title.trim()], ['category', post.category], ['summary', post.summary.trim()], ['content', textOf(post.content_html)],
    ['cover', post.cover?.url], ['cover_alt', !post.cover?.url || post.cover.alt.trim()],
] as [BlogGap, unknown][]).filter(([, there]) => !there).map(([name]) => name);

/** Gives every h2 an id and lists them for the table of contents. */
export function withHeadings(html: string): { html: string; headings: { id: string; text: string }[] } {
    const headings: { id: string; text: string }[] = [];
    const out = html.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/g, (all, attributes, inner) => {
        const text = textOf(inner).replace(/&amp;/g, '&');
        if (!text) return all;
        const id = `muc-${headings.length + 1}-${slugify(text).slice(0, 60)}`;
        headings.push({ id, text });
        return `<h2${attributes} id="${id}">${inner}</h2>`;
    });
    return { html: out, headings };
}
