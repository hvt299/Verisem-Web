import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { pageMetadata, plainText, publicData } from '@/lib/public-pages';
import type { Company } from '@/types';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const company = await publicData<Company>(`/companies/public/${encodeURIComponent((await params).id)}?track=false`);
    if (!company) return {};
    return pageMetadata({
        title: company.name,
        description: plainText(company.description) || company.name,
        path: `/companies/${company.id}`,
        image: company.banner_url || company.logo_url,
    });
}

export default function CompanyLayout({ children }: { children: ReactNode }) {
    return children;
}
