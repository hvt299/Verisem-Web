import type { MetadataRoute } from 'next';
import { ROUTES } from '@/constants/routes';
import { publicData, siteOrigin } from '@/lib/public-pages';

type Row = { id: string; updated_at?: string | null };
const PAGES = [ROUTES.HOME, ROUTES.PUBLIC_JOBS, ROUTES.PUBLIC_COMPANIES, ROUTES.BLOG, ROUTES.FEATURES, ROUTES.PRICING, ROUTES.ABOUT, ROUTES.SUPPORT, ROUTES.TERMS, ROUTES.PRIVACY];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const origin = await siteOrigin();
    const found = (await publicData<{ data: { jobs: Row[]; companies: Row[]; posts: Row[] } }>('/system/sitemap'))?.data;
    const rows = (list: Row[] | undefined, path: string) => (list || []).map(r => ({ url: `${origin}/${path}/${encodeURIComponent(r.id)}`, lastModified: r.updated_at || undefined }));
    return [
        ...PAGES.map(path => ({ url: `${origin}${path === '/' ? '' : path}` })),
        ...rows(found?.jobs, 'jobs'), ...rows(found?.companies, 'companies'), ...rows(found?.posts, 'blog'),
    ];
}
