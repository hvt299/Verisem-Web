import type { Metadata } from 'next';
import { headers } from 'next/headers';

// Server only: what search engines and link previews read about the public pages.
const BACKEND_ORIGIN = (process.env.BACKEND_ORIGIN || 'http://localhost:8000').replace(/\/+$/, '');

/** null when the record does not exist or the API does not answer: the page then keeps the site's own title. */
export async function publicData<T>(path: string): Promise<T | null> {
    try {
        const res = await fetch(`${BACKEND_ORIGIN}/api/v1${path}`, { next: { revalidate: 300 }, signal: AbortSignal.timeout(5000) });
        return res.ok ? await res.json() : null;
    } catch {
        return null;
    }
}

/** Address of this site: SITE_URL, or the host of the request. */
export async function siteOrigin(): Promise<string> {
    if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/+$/, '');
    const h = await headers();
    const host = h.get('x-forwarded-host') || h.get('host') || 'localhost:3000';
    return `${h.get('x-forwarded-proto') || (host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https')}://${host}`;
}

const ENTITIES: Record<string, string> = { '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };

/** One line of plain text out of the editor's HTML. */
export function plainText(html: string | null | undefined, max = 160): string {
    const text = (html || '').replace(/<[^>]*>/g, ' ').replace(/&(nbsp|amp|lt|gt|quot|#39);/g, e => ENTITIES[e]).replace(/\s+/g, ' ').trim();
    return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export async function pageMetadata({ title, description, path, image, type = 'website' }: {
    title: string; description: string; path: string; image?: string | null; type?: 'website' | 'article';
}): Promise<Metadata> {
    const images = image ? [image] : undefined;
    return {
        metadataBase: new URL(await siteOrigin()),
        title: `${title} | Verisem`,
        description,
        alternates: { canonical: path },
        openGraph: { title, description, url: path, siteName: 'Verisem', type, images },
        twitter: { card: image ? 'summary_large_image' : 'summary', title, description, images },
    };
}
