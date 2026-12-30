import type { MetadataRoute } from 'next';
import { siteOrigin } from '@/lib/public-pages';

export default async function robots(): Promise<MetadataRoute.Robots> {
    return {
        rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/admin/', '/hr/', '/applicant/', '/login', '/register', '/verify', '/invite', '/reset-password', '/forgot-password', '/confirm-email'] },
        sitemap: `${await siteOrigin()}/sitemap.xml`,
    };
}
