'use client';

import { ROUTES } from '@/constants/routes';
import { Building2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from '@/store/useLanguageStore';

interface CompanyMarqueeProps {
    companies: any[];
    onSelectCompany?: (companyName: string) => void;
}

const MAX_LOGOS = 24;          // enough for a full strip; more only costs memory and paint time
const MIN_LOGOS = 8;           // short lists are repeated so the strip has no gap
const SECONDS_PER_LOGO = 4;    // constant speed whatever the number of logos

export default function CompanyMarquee({ companies, onSelectCompany }: CompanyMarqueeProps) {
    const router = useRouter();
    const { t } = useTranslation();
    const [shuffled, setShuffled] = useState<any[]>([]);

    useEffect(() => {
        // Only verified companies are shown (the API already filters; this guards stale caches).
        const verified = (companies || []).filter((c) => c && (!c.status || c.status === 'verified'));
        if (verified.length === 0) {
            setShuffled([]);
            return;
        }
        // Logos first, then a random order, shuffled once per data load (client only: no hydration mismatch).
        const withLogo = verified.filter((c) => c.logo_url);
        const pool = (withLogo.length >= MIN_LOGOS ? withLogo : verified)
            .map((c) => ({ c, r: Math.random() }))
            .sort((a, b) => a.r - b.r)
            .map(({ c }) => c)
            .slice(0, MAX_LOGOS);
        let list = pool;
        while (list.length < MIN_LOGOS) list = [...list, ...pool];
        setShuffled(list);
    }, [companies]);

    const duration = useMemo(() => `${Math.max(30, shuffled.length * SECONDS_PER_LOGO)}s`, [shuffled.length]);

    if (shuffled.length === 0) return null;

    const renderCompany = (company: any, index: number, copy: number) => {
        const companyId = company?.id || null;
        const companyName = company?.name || t('companies.anonymous', undefined, 'Công ty');
        const logoUrl = company?.logo_url || null;

        return (
            <button
                key={`${copy}-${index}-${companyId || companyName}`}
                type="button"
                title={companyName}
                aria-label={companyName}
                tabIndex={copy === 0 ? 0 : -1}
                onClick={() => {
                    if (companyId) {
                        router.push(ROUTES.PUBLIC_COMPANY_DETAIL(companyId));
                    } else if (onSelectCompany) {
                        onSelectCompany(companyName);
                    }
                }}
                className="group w-32 h-20 md:w-40 md:h-24 flex shrink-0 items-center justify-center rounded-xl opacity-60 hover:opacity-100 transition-opacity duration-300"
            >
                {logoUrl ? (
                    <img
                        src={logoUrl}
                        alt={companyName}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="max-w-full max-h-full w-auto h-auto object-contain grayscale group-hover:grayscale-0"
                        onError={(e) => {
                            e.currentTarget.style.display = 'none';
                        }}
                    />
                ) : (
                    <div className="w-14 h-14 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500">
                        <Building2 className="w-7 h-7" />
                    </div>
                )}
            </button>
        );
    };

    return (
        <section className="py-10 border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/30 transition-colors overflow-hidden">
            <div className="max-w-full mx-auto flex flex-col items-center">
                <p className="text-xs font-bold tracking-widest text-slate-500 uppercase mb-8">
                    {t('landing.marquee.trusted_by', undefined, 'Được tin dùng bởi các doanh nghiệp')}
                </p>

                <div className="company-marquee relative w-full flex overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-white dark:from-[rgba(15,23,42,0.3)] to-transparent z-10 pointer-events-none" />
                    <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-white dark:from-[rgba(15,23,42,0.3)] to-transparent z-10 pointer-events-none" />

                    {/* Two identical halves: moving by -50% loops seamlessly. Paused on hover. */}
                    <div
                        className="company-marquee-track flex w-max"
                        style={{ ['--marquee-duration' as string]: duration } as React.CSSProperties}
                    >
                        {[0, 1].map((copy) => (
                            <div key={copy} aria-hidden={copy === 1} className="flex gap-8 md:gap-16 shrink-0 px-4 md:px-8">
                                {shuffled.map((company, index) => renderCompany(company, index, copy))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
