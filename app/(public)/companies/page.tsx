'use client';

import { EmptyState } from '@/components/ui/EmptyState';
import { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

import PublicHeader from '@/components/layout/PublicHeader';
import PageHero from '@/components/layout/PageHero';
import PublicFooter from '@/components/layout/PublicFooter';
import { useTranslation } from '@/store/useLanguageStore';
import CompanyCard from '@/components/companies/CompanyCard';
import CompanySearchBar, { useCompanyFilterChips, type CompanyFilters } from '@/components/companies/CompanySearchBar';
import ResultsBar from '@/components/filters/ResultsBar';
import LoadError from '@/components/ui/LoadError';
import { CardListSkeleton } from '@/components/ui/Skeletons';
import { useAuthStore } from '@/store/useAuthStore';
import { Company } from '@/types';
import { companyService } from '@/features/company/company.service';

const NO_FILTERS: CompanyFilters = { industry: '', provinceCodes: [], districtCodes: [], wardCodes: [], foreignLocation: '', size: '' };
const SORTS = ['rating', 'views', 'newest'] as const;
const PAGE_SIZE = 12;

export default function PublicCompaniesPage() {
    const { isAuthenticated, user } = useAuthStore();
    const { t } = useTranslation();
    const searchParams = useSearchParams();

    const [companies, setCompanies] = useState<Company[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const [isScrolled, setIsScrolled] = useState(false);

    const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
    const [sortBy, setSortBy] = useState<(typeof SORTS)[number]>('rating');
    const [currentPage, setCurrentPage] = useState(1);

    const scrollToResults = () => {
        if (typeof window !== 'undefined') {
            const el = document.getElementById('companies-results-section');
            if (el) {
                const yOffset = -90;
                const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
                window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
            }
        }
    };

    const handleFiltersChange = (newFilters: CompanyFilters) => {
        setFilters(newFilters);
        setCurrentPage(1);
        if (typeof window !== 'undefined' && window.scrollY > 350) {
            scrollToResults();
        }
    };

    const handleClearFilters = () => {
        setFilters(NO_FILTERS); // the keyword has its own button
        if (typeof window !== 'undefined' && window.scrollY > 350) {
            scrollToResults();
        }
    };

    const handlePageChange = (newPage: number) => {
        setCurrentPage(newPage);
        scrollToResults();
    };

    const [searchQuery, setSearchQuery] = useState(searchParams.get('keyword') || '');
    const [filters, setFilters] = useState<CompanyFilters>({
        industry: searchParams.get('industry') || '',
        provinceCodes: searchParams.get('provinces')?.split(',').filter(Boolean) || [] as string[],
        districtCodes: searchParams.get('districts')?.split(',').filter(Boolean) || [] as string[],
        wardCodes: searchParams.get('wards')?.split(',').filter(Boolean) || [] as string[],
        foreignLocation: searchParams.get('foreign') || '',
        size: searchParams.get('size') || ''
    });

    // Lắng nghe thay đổi của searchParams khi người dùng click từ Mega Menu hoặc liên kết ngoài
    useEffect(() => {
        const kw = searchParams.get('keyword') || '';
        const provs = searchParams.get('provinces')?.split(',').filter(Boolean) || [];
        const dists = searchParams.get('districts')?.split(',').filter(Boolean) || [];
        const ind = searchParams.get('industry') || '';
        const sz = searchParams.get('size') || '';

        setSearchQuery(kw);
        setFilters(prev => ({
            ...prev,
            provinceCodes: provs,
            districtCodes: dists,
            wardCodes: searchParams.get('wards')?.split(',').filter(Boolean) || [],
            foreignLocation: searchParams.get('foreign') || '',
            industry: ind,
            size: sz,
        }));
    }, [searchParams]);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                // active_jobs_count comes from the API (open jobs not past their deadline);
                // the page no longer downloads every job to count them (P3-1d).
                const allCompanies = await companyService.getAllPublicCompanies();

                const data = allCompanies.map((c: Company) => ({ ...c, active_jobs_count: c.active_jobs_count ?? 0 }));
                setCompanies(data);
            } catch (error) {
                console.error('Không thể tải danh sách công ty:', error);
                setHasError(true);
            } finally {
                setIsLoading(false);
            }
        };
        fetchInitialData();
    }, [attempt]);

    const retry = () => {
        setHasError(false);
        setIsLoading(true);
        setAttempt(n => n + 1);
    };

    const filteredCompanies = useMemo(() => {
        let result = [...companies];

        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            result = result.filter(c =>
                c.name.toLowerCase().includes(query) ||
                (c.tax_code && c.tax_code.includes(query)) ||
                c.location?.street_address?.toLowerCase().includes(query)
            );
        }

        // Cập nhật logic lọc theo mảng industries
        // Header links may pass several values ("51-200,201-1000"), so both filters accept a list.
        const anyOf = (value: string) => value.split(',').map(v => v.trim()).filter(Boolean);
        if (filters.industry) {
            const industries = anyOf(filters.industry);
            result = result.filter(c => (c.industries || []).some((i: string) => industries.includes(i)));
        }
        if (filters.size) {
            const sizes = anyOf(filters.size);
            result = result.filter(c => sizes.includes(c.size || ''));
        }

        const hasLocationFilter = filters.provinceCodes.length > 0 || filters.districtCodes.length > 0 || filters.wardCodes.length > 0 || filters.foreignLocation;
        if (hasLocationFilter) {
            result = result.filter(c => {
                const matchProv = filters.provinceCodes.includes(c.location?.province_code || '');
                const matchDist = filters.districtCodes.includes(c.location?.district_code || '');
                const matchWard = filters.wardCodes.includes(c.location?.ward_code || '');
                const matchForeign = filters.foreignLocation && c.location?.country !== 'Việt Nam' && c.location?.street_address?.toLowerCase().includes(filters.foreignLocation.toLowerCase());

                return matchProv || matchDist || matchWard || matchForeign;
            });
        }

        switch (sortBy) {
            case 'rating': result.sort((a, b) => (b.avg_rating || 0) - (a.avg_rating || 0)); break;
            case 'views': result.sort((a, b) => (b.view_count || 0) - (a.view_count || 0)); break;
            case 'newest': result.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()); break;
        }

        return result;
    }, [companies, searchQuery, filters, sortBy]);

    const chips = useCompanyFilterChips(filters, handleFiltersChange);
    const pageCount = Math.ceil(filteredCompanies.length / PAGE_SIZE);

    useEffect(() => {
        setCurrentPage(1);
    }, [filters, searchQuery, sortBy]);

    const clearFilters = () => {
        setFilters(NO_FILTERS);
        setSearchQuery('');
        setSortBy('rating');
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col transition-colors duration-300">
            <PublicHeader isScrolled={isScrolled} isAuthenticated={isAuthenticated} user={user} />

            {/* Khối Hero Banner Tích hợp Pattern */}
            <PageHero
                title={`${t('companies.title_prefix')} ${t('companies.title_highlight')}`}
                description={companies.length > 0
                            ? t('companies.hero_subtitle', { count: companies.length }, `Tìm hiểu văn hóa doanh nghiệp và cơ hội nghề nghiệp tại ${companies.length} tổ chức uy tín.`)
                            : t('companies.hero_subtitle_hundreds', undefined, 'Tìm hiểu văn hóa doanh nghiệp và cơ hội nghề nghiệp tại hàng trăm tổ chức uy tín.')}
                photo={{ src: '/images/da-nang.jpg', alt: t('public_pages.photos.da_nang') }}
            />

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 relative z-10 flex flex-col gap-20">
                <div id="companies-results-section" className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start scroll-mt-28">

                    {/* CỘT TRÁI (25%): Bộ lọc dính (Sticky Sidebar) */}
                    <aside className="w-full lg:w-72 shrink-0 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-1 lg:pb-4 [scrollbar-width:thin] scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
                        <CompanySearchBar
                            searchQuery={searchQuery}
                            onSearchChange={setSearchQuery}
                            filters={filters}
                            onFiltersChange={handleFiltersChange}
                            onClearFilters={handleClearFilters}
                            activeFiltersCount={chips.length}
                            total={filteredCompanies.length}
                        />
                    </aside>

                    {/* CỘT PHẢI (75%): Kết quả lọc */}
                    <div className="w-full min-w-0 lg:flex-1 flex flex-col gap-6">

                        <ResultsBar
                            summary={isLoading || hasError ? '' : t('companies.result_count', { count: filteredCompanies.length })}
                            chips={chips}
                            sort={sortBy} sortOptions={SORTS.map(value => ({ value, label: t(`companies.sort.${value}`) }))} onSort={setSortBy}
                            view={viewMode} onView={setViewMode}
                        />

                        {/* Danh sách Công ty */}
                        {isLoading ? (
                            <CardListSkeleton label={t('companies.loading_companies')} grid={viewMode === 'grid'} />
                        ) : hasError ? (
                            <LoadError onRetry={retry} />
                        ) : filteredCompanies.length === 0 ? (
                            <EmptyState
                                art="companies"
                                title={t('companies.no_results', undefined, 'Không tìm thấy công ty phù hợp')}
                                description={t('companies.no_results_desc', undefined, 'Thử thay đổi từ khóa hoặc thiết lập lại bộ lọc.')}
                                action={<button onClick={clearFilters} className="rounded-lg border border-border bg-surface px-4 h-10 text-sm font-semibold text-text transition-colors hover:border-border-hover hover:bg-surface-hover">{t('companies.clear_filters', undefined, 'Xóa toàn bộ bộ lọc')}</button>}
                            />
                        ) : (
                            <>
                                <div className={`grid gap-5 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'}`}>
                                    {filteredCompanies.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE).map(company => (
                                        <CompanyCard key={company.id} company={company} viewMode={viewMode} />
                                    ))}
                                </div>

                                {pageCount > 1 && (
                                    <div className="mt-8 flex items-center justify-center gap-4">
                                        <button aria-label={t('common.a11y.prev')} disabled={currentPage === 1} onClick={() => handlePageChange(currentPage - 1)} className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                            <ChevronLeft className="w-5 h-5" />
                                        </button>
                                        <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                                            <span className="text-blue-600 dark:text-blue-400">{currentPage}</span> / {pageCount}
                                        </span>
                                        <button aria-label={t('common.a11y.next')} disabled={currentPage === pageCount} onClick={() => handlePageChange(currentPage + 1)} className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                            <ChevronRight className="w-5 h-5" />
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </main>

            <PublicFooter />
        </div>
    );
}