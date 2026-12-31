'use client';

import { useRouter } from 'next/navigation';
import { Search, MapPin, Briefcase } from 'lucide-react';
import Link from 'next/link';
import EvidencePreview from './EvidencePreview';
import IndustryPicker from '@/components/pickers/IndustryPicker';
import LocationPicker from '@/components/pickers/LocationPicker';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';

interface HeroSectionProps {
    searchQuery: string;
    setSearchQuery: (val: string) => void;
    filters: any;
    setFilters: (val: any) => void;
}

export default function HeroSection({
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
}: HeroSectionProps) {
    const router = useRouter();
    const { t } = useTranslation();
    const suggestions = [1, 2, 3, 4].map((n) => t(`landing.hero.suggest${n}`));

    const handleSearch = () => {
        const params = new URLSearchParams();

        if (searchQuery.trim()) {
            params.append('keyword', searchQuery.trim());
        }

        if (filters.industry) {
            params.append('industry', filters.industry);
        }

        if (filters.provinceCodes?.length > 0) {
            params.append('provinces', filters.provinceCodes.join(','));
        }

        if (filters.districtCodes?.length > 0) {
            params.append('districts', filters.districtCodes.join(','));
        }

        if (filters.wardCodes?.length > 0) {
            params.append('wards', filters.wardCodes.join(','));
        }

        if (filters.foreignLocation) {
            params.append('foreign', filters.foreignLocation);
        }

        router.push(`${ROUTES.PUBLIC_JOBS}?${params.toString()}`);
    };

    return (
        <section className="relative z-30 border-b border-border bg-surface pb-10 pt-28 lg:pb-14 lg:pt-32">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.08fr] lg:gap-14">
                    <div className="animate-in fade-in slide-in-from-bottom-3">
                        <h1 className="text-[2.1rem] font-bold leading-[1.15] tracking-tight text-text sm:text-5xl lg:text-[3.35rem]">
                            {t('landing.hero.title')}
                        </h1>
                        <p className="mt-5 max-w-lg text-base leading-relaxed text-text-muted sm:text-lg">{t('landing.hero.subtitle')}</p>
                        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                            <Link href={ROUTES.PUBLIC_JOBS} className="inline-flex items-center rounded-xl bg-button-primary-bg px-5 py-3 text-sm font-semibold text-button-primary-text transition-colors hover:bg-button-primary-hover">{t('landing.hero.cta_applicant')}</Link>
                            <Link href="#recruiters" className="text-sm font-semibold text-primary-600 underline-offset-4 hover:underline dark:text-primary-400">{t('landing.hero.cta_recruiter')}</Link>
                        </div>
                    </div>
                    <EvidencePreview />
                </div>

                {/* Search */}
                <div className="relative mt-10 lg:mt-12">
                    <div className="rounded-2xl border border-input-border bg-surface p-2 shadow-md">
                        <div className="flex flex-col md:flex-row md:items-center">
                            {/* Keyword */}
                            <div className="flex min-w-0 flex-[1.35] items-center px-4 py-2.5 md:px-5">
                                <Search className="h-5 w-5 shrink-0 text-slate-500 dark:text-slate-400" />
                                <input
                                    type="text"
                                    placeholder={t('landing.hero.keyword_placeholder', undefined, 'Từ khóa, công ty...')}
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                    className="w-full border-none bg-transparent px-3 text-sm font-medium text-slate-800 outline-none placeholder:text-slate-500 dark:text-white"
                                />
                            </div>

                            <div className="mx-4 hidden h-7 w-px bg-slate-200 dark:bg-slate-800 md:block" />

                            {/* Industry */}
                            <div className="flex min-w-0 flex-1 items-center border-t border-slate-100 px-4 py-2 dark:border-slate-800 md:border-t-0 md:px-5">
                                <Briefcase className="h-5 w-5 shrink-0 text-slate-500 dark:text-slate-400" />
                                <IndustryPicker bare className="px-3 py-2" value={filters.industry ? filters.industry.split(',') : []}
                                    onChange={([industry]) => setFilters({ ...filters, industry: industry || '', skills: [] })} />
                            </div>

                            <div className="mx-4 hidden h-7 w-px bg-slate-200 dark:bg-slate-800 md:block" />

                            {/* Location */}
                            <div className="flex min-w-0 flex-1 items-center border-t border-slate-100 px-4 py-2 dark:border-slate-800 md:border-t-0 md:px-5">
                                <MapPin className="h-5 w-5 shrink-0 text-slate-500 dark:text-slate-400" />
                                <LocationPicker bare className="px-3 py-2" value={filters} onChange={areas => setFilters({ ...filters, ...areas })} />
                            </div>

                            {/* Search */}
                            <button
                                type="button"
                                onClick={handleSearch}
                                className="mt-1 flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-button-primary-bg px-7 py-3 text-sm font-semibold text-button-primary-text transition-colors hover:bg-button-primary-hover md:mt-0 md:w-auto md:rounded-xl"
                            >
                                <Search className="h-4 w-4" />
                                {t('landing.hero.search_btn', undefined, 'Tìm việc')}
                            </button>
                        </div>
                    </div>
                    <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 px-1 text-sm text-text-muted">
                        {t('landing.hero.popular_searches')}
                        {suggestions.map((word) => (
                            <Link key={word} href={`${ROUTES.PUBLIC_JOBS}?keyword=${encodeURIComponent(word)}`} className="font-medium text-text underline decoration-border-hover underline-offset-4 hover:text-primary-600 hover:decoration-primary-600 dark:hover:text-primary-400">{word}</Link>
                        ))}
                    </p>
                </div>
            </div>
        </section>
    );
}