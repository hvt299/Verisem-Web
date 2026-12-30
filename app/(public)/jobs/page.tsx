'use client';

import { EmptyState } from '@/components/ui/EmptyState';
import { useState, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { PublicJobsQuery, PublicJobsSort } from '@/features/job/job.service';
import { usePublicJobsPage } from '@/features/job/usePublicJobsPage';
import { systemService } from '@/features/system/system.service';
import JobSearchBar from '@/components/jobs/JobSearchBar';
import JobCard from '@/components/jobs/JobCard';
import { Loader2, LayoutGrid, List, ChevronLeft, ChevronRight } from 'lucide-react';

import PublicHeader from '@/components/layout/PublicHeader';
import PageHero from '@/components/layout/PageHero';
import PublicFooter from '@/components/layout/PublicFooter';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import JobShelf from '@/components/jobs/JobShelf';
import { ROUTES } from '@/constants/routes';
import { companyService } from '@/features/company/company.service';
import PromoBanner from '@/components/ads/PromoBanner';

export default function PublicJobsPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { isAuthenticated, user } = useAuthStore();
    const { t } = useTranslation();

    const scrollToResults = () => {
        if (typeof window !== 'undefined') {
            const el = document.getElementById('results-section');
            if (el) {
                const yOffset = -90;
                const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
                window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
            }
        }
    };

    const handleFiltersChange = (newFilters: any) => {
        setFilters(newFilters); // a new query starts at page 1 (usePublicJobsPage)
        if (typeof window !== 'undefined' && window.scrollY > 350) {
            scrollToResults();
        }
    };

    const handleClearFilters = () => {
        clearFilters();
        if (typeof window !== 'undefined' && window.scrollY > 350) {
            scrollToResults();
        }
    };

    const handlePageChange = (newPage: number) => {
        setCurrentPage(newPage);
        scrollToResults();
    };

    const [isScrolled, setIsScrolled] = useState(false);

    const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
    const [sortBy, setSortBy] = useState<PublicJobsSort>('newest');
    const [hotSort, setHotSort] = useState<PublicJobsSort>('newest');
    const [latestSort, setLatestSort] = useState<PublicJobsSort>('newest');

    const [searchQuery, setSearchQuery] = useState(searchParams.get('keyword') || '');
    // The keyword goes to the server, so wait until typing pauses.
    const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);
    useEffect(() => {
        const id = setTimeout(() => setDebouncedSearch(searchQuery), 350);
        return () => clearTimeout(id);
    }, [searchQuery]);
    const [filters, setFilters] = useState({
        provinceCodes: searchParams.get('provinces')?.split(',').filter(Boolean) || [] as string[],
        districtCodes: searchParams.get('districts')?.split(',').filter(Boolean) || [] as string[],
        wardCodes: searchParams.get('wards')?.split(',').filter(Boolean) || [] as string[],
        foreignLocation: searchParams.get('foreign') || '',
        workMode: searchParams.get('workMode') || '',
        jobLevel: searchParams.get('jobLevel') || '',
        employmentType: searchParams.get('employmentType') || '',
        salaryRange: searchParams.get('salaryRange') || '',
        experienceRange: searchParams.get('experienceRange') || '',
        isHot: searchParams.get('jobType') === 'hot',
        jobType: searchParams.get('jobType') || 'all',
        skills: [] as string[],
        company: searchParams.get('company') || '',
        industry: searchParams.get('industry') || '',
        education: ''
    });

    const [filterOptions, setFilterOptions] = useState({
        locations: [] as any[], workModes: [] as string[], jobLevels: [] as string[], employmentTypes: [] as string[], skills: [] as string[], companies: [] as string[], industries: [] as string[], educations: [] as string[]
    });

    // Lắng nghe thay đổi của searchParams khi người dùng click từ Mega Menu hoặc liên kết ngoài
    useEffect(() => {
        const kw = searchParams.get('keyword') || '';
        const provs = searchParams.get('provinces')?.split(',').filter(Boolean) || [];
        const dists = searchParams.get('districts')?.split(',').filter(Boolean) || [];
        const ind = searchParams.get('industry') || '';
        const wm = searchParams.get('workMode') || '';
        const jl = searchParams.get('jobLevel') || '';
        const jt = searchParams.get('jobType') || 'all';
        const sal = searchParams.get('salaryRange') || '';
        const comp = searchParams.get('company') || '';

        setSearchQuery(kw);
        setFilters(prev => ({
            ...prev,
            provinceCodes: provs,
            districtCodes: dists,
            industry: ind,
            workMode: wm,
            jobLevel: jl,
            jobType: jt,
            isHot: jt === 'hot',
            salaryRange: sal,
            company: comp,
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
                const [companyList, locationsRes] = await Promise.all([
                    companyService.getAllPublicCompanies(),
                    systemService.getLocations()
                ]);
                const companies = [...new Set(companyList.map(c => c.name).filter(Boolean))] as string[];
                setFilterOptions(prev => ({ ...prev, locations: locationsRes, companies }));
            } catch (error) {
                console.error('Không thể tải bộ lọc việc làm:', error);
            }
        };
        fetchInitialData();
    }, []);

    // P3-1d: filtering, sorting and paging run on the server. Values keep the URL format; header
    // links may pass several values ("Senior,Lead,Manager"), which the API accepts as a list.
    const listQuery = useMemo<Omit<PublicJobsQuery, 'page' | 'page_size'>>(() => ({
        q: debouncedSearch.trim() || undefined,
        is_hot: filters.jobType === 'hot' || filters.isHot ? true : filters.jobType === 'normal' ? false : undefined,
        industry: filters.industry || undefined,
        company: filters.company || undefined,
        provinces: filters.provinceCodes.join(',') || undefined,
        districts: filters.districtCodes.join(',') || undefined,
        wards: filters.wardCodes.join(',') || undefined,
        foreign: filters.foreignLocation || undefined,
        work_mode: filters.workMode || undefined,
        job_level: filters.jobLevel || undefined,
        employment_type: filters.employmentType || undefined,
        salary: filters.salaryRange || undefined,
        experience: filters.experienceRange || undefined,
        skills: filters.skills.join(',') || undefined,
        sort: sortBy,
    }), [debouncedSearch, filters, sortBy]);

    const PAGE_SIZE = 10;
    const results = usePublicJobsPage(listQuery, PAGE_SIZE);
    const currentPage = results.page;
    const setCurrentPage = results.setPage;
    const totalResultPages = results.totalPages;
    const isLoading = results.isLoading && results.jobs.length === 0;

    const hot = usePublicJobsPage({ is_hot: true, sort: hotSort }, 9);
    const latest = usePublicJobsPage({ sort: latestSort }, 9);

    const shelfSorts: { value: PublicJobsSort; label: string }[] = [
        { value: 'newest', label: t('landing.latest_jobs.sort_latest') },
        { value: 'salary_high', label: t('landing.latest_jobs.sort_salary') },
    ];

    const activeFiltersCount = Object.entries(filters).filter(([key, value]) => {
        if (key === 'jobType') return value === 'hot' || value === 'normal';
        if (key === 'isHot') return false;
        if (Array.isArray(value)) return value.length > 0;
        return value !== '' && value !== false;
    }).length + (searchQuery ? 1 : 0);

    const clearFilters = () => {
        setFilters({ provinceCodes: [], districtCodes: [], wardCodes: [], foreignLocation: '', workMode: '', jobLevel: '', employmentType: '', salaryRange: '', experienceRange: '', isHot: false, jobType: 'all', skills: [], company: '', industry: '', education: '' });
        setSearchQuery('');
        setSortBy('newest');
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col transition-colors duration-300">
            <PublicHeader isScrolled={isScrolled} isAuthenticated={isAuthenticated} user={user} />

            {/* Khối Hero Banner Tích hợp Pattern */}
            <PageHero
                title={`${t('jobs.title_prefix')} ${t('jobs.title_highlight')}`}
                description={latest.total > 0
                            ? t('jobs.hero_subtitle', { count: latest.total }, `Hơn ${latest.total} cơ hội việc làm từ các doanh nghiệp hàng đầu đang chờ đón bạn.`)
                            : t('jobs.hero_subtitle_thousands', undefined, 'Hàng ngàn cơ hội việc làm từ các doanh nghiệp hàng đầu đang chờ đón bạn.')}
                photo={{ src: '/images/laptops.jpg', alt: t('public_pages.photos.laptops') }}
            />

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 relative z-10 flex flex-col gap-16">

                {/* ================= PHẦN 1: BỘ LỌC & KẾT QUẢ TÌM KIẾM ================= */}
                <div className="w-full flex flex-col gap-6">
                    {/* Banner tài trợ / Khuyến mại phong cách TopCV / VietnamWorks */}
                    <PromoBanner
                        variant="ribbon"
                        title={t('common.promo.pro_title', undefined, 'Nâng cấp Verisem – AI Mentor gợi ý sửa CV, chấm điểm độ khớp đến 100 lần mỗi ngày')}
                        description={t('common.promo.pro_desc', undefined, 'Tối ưu hồ sơ năng lực theo chuẩn ATS quốc tế và nhận diện lỗ hổng kỹ năng trong 3 giây.')}
                        badge={t('common.promo.verisem_offer', undefined, 'Ưu đãi Verisem')}
                        ctaText={t('common.promo.explore_now', undefined, 'Khám phá ngay')}
                        ctaLink="/pricing"
                        className="w-full"
                    />

                    {/* ================= LAYOUT 25% - 75% ================= */}
                    <div id="results-section" className="flex flex-col lg:flex-row gap-8 items-start scroll-mt-28">

                    {/* CỘT TRÁI (25%): Bộ lọc dính (Sticky Sidebar) */}
                    <aside className="w-full lg:w-1/4 shrink-0 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto pr-1 pb-4 [scrollbar-width:thin] scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
                        <JobSearchBar
                            searchQuery={searchQuery}
                            onSearchChange={setSearchQuery}
                            filters={filters}
                            onFiltersChange={handleFiltersChange}
                            filterOptions={filterOptions}
                            onClearFilters={handleClearFilters}
                            activeFiltersCount={activeFiltersCount}
                        />
                                            <div className="mt-6">
                            <PromoBanner
                                variant="sidebar"
                                title={t('common.promo.hr_service_title', undefined, 'Dịch vụ Tuyển dụng Doanh nghiệp')}
                                description={t('common.promo.hr_service_desc', undefined, 'Đăng ký tư vấn tuyển dụng & xếp hạng ứng viên tự động bằng AI.')}
                                badge={t('common.promo.for_hr', undefined, 'Dành cho HR')}
                                ctaText={t('common.promo.get_quote', undefined, 'Nhận báo giá')}
                                ctaLink="/pricing"
                            />
                        </div>
                    </aside>

                    {/* CỘT PHẢI (75%): Kết quả lọc */}
                    <div className="w-full lg:w-3/4 flex flex-col gap-6">

                        {/* Header điều hướng (ViewMode, Sort) */}
                        <div className="flex flex-col sm:flex-row items-center justify-between text-sm text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm gap-4">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {t('jobs.found_results', { count: results.total }, `Tìm thấy ${results.total} vị trí phù hợp`)}
                            </span>

                            <div className="flex items-center gap-4">
                                {activeFiltersCount > 0 && (
                                    <button onClick={clearFilters} className="text-rose-600 dark:text-rose-400 font-semibold hover:underline hidden md:block">
                                        {t('jobs.filters.clear_count', { count: activeFiltersCount }, `Xóa (${activeFiltersCount}) bộ lọc`)}
                                    </button>
                                )}
                                <div className="flex items-center gap-2 border-r border-slate-200 dark:border-slate-700 pr-4">
                                    <label className="font-semibold hidden sm:block">{t('jobs.sort.label', undefined, 'Sắp xếp:')}</label>
                                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value as PublicJobsSort)} className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500 transition-colors cursor-pointer">
                                        <option value="newest">{t('jobs.sort.newest', undefined, 'Mới nhất')}</option>
                                        <option value="oldest">{t('jobs.sort.oldest', undefined, 'Cũ nhất')}</option>
                                        <option value="salary_high">{t('jobs.sort.salary_high', undefined, 'Lương cao nhất')}</option>
                                        <option value="salary_low">{t('jobs.sort.salary_low', undefined, 'Lương thấp nhất')}</option>
                                    </select>
                                </div>
                                <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                                    <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-lg flex items-center justify-center transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-300' : 'text-slate-500 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`} title={t('jobs.grid_view', undefined, 'Lưới')}>
                                        <LayoutGrid className="w-5 h-5" />
                                    </button>
                                    <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-lg flex items-center justify-center transition-all ${viewMode === 'list' ? 'bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-300' : 'text-slate-500 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`} title={t('jobs.list_view', undefined, 'Danh sách')}>
                                        <List className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center py-20 text-blue-500 dark:text-blue-400">
                                <Loader2 className="w-10 h-10 animate-spin mb-4" />
                                <p className="text-slate-500 dark:text-slate-400 font-medium">{t('jobs.loading_jobs', undefined, 'Đang tải việc làm...')}</p>
                            </div>
                        ) : results.jobs.length === 0 ? (
                            <EmptyState
                                art="search"
                                title={t('jobs.no_results', undefined, 'Không tìm thấy việc làm phù hợp với tiêu chí lọc.')}
                                action={<button onClick={clearFilters} className="rounded-lg border border-border bg-surface px-4 h-10 text-sm font-semibold text-text transition-colors hover:border-border-hover hover:bg-surface-hover">{t('jobs.filters.clear_all', undefined, 'Xóa bộ lọc')}</button>}
                            />
                        ) : (
                            <>
                                {/* Grid kết quả lọc */}
                                <div
                                    className={`grid gap-5 transition-opacity ${results.isLoading ? 'opacity-60' : ''} ${viewMode === 'grid'
                                        ? 'grid-cols-1 xl:grid-cols-2'
                                        : 'grid-cols-1'
                                        }`}
                                >
                                    {results.jobs.map(job => (
                                        <JobCard
                                            key={job.id}
                                            job={job}
                                            viewMode={viewMode}
                                        />
                                    ))}
                                </div>

                                {/* Phân trang Kết quả lọc */}
                                {totalResultPages > 1 && (
                                    <div className="mt-6 flex items-center justify-center gap-4">
                                        <button aria-label={t('common.a11y.prev')} disabled={currentPage === 1} onClick={() => handlePageChange(currentPage - 1)} className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                            <ChevronLeft className="w-5 h-5" />
                                        </button>
                                        <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                                            <span className="text-blue-600 dark:text-blue-400">{currentPage}</span> / {totalResultPages}
                                        </span>
                                        <button aria-label={t('common.a11y.next')} disabled={currentPage >= totalResultPages} onClick={() => handlePageChange(currentPage + 1)} className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                            <ChevronRight className="w-5 h-5" />
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>

                </div>

                <JobShelf
                    title={t('landing.hot_jobs.title')}
                    subtitle={t('landing.hot_jobs.subtitle')}
                    viewAllHref={`${ROUTES.PUBLIC_JOBS}?jobType=hot`}
                    sort={hotSort}
                    onSortChange={setHotSort}
                    sortOptions={shelfSorts}
                    data={hot}
                    className="border-t border-border pt-12"
                />
                <JobShelf
                    title={t('landing.latest_jobs.title')}
                    subtitle={t('landing.latest_jobs.subtitle')}
                    viewAllHref={ROUTES.PUBLIC_JOBS}
                    sort={latestSort}
                    onSortChange={setLatestSort}
                    sortOptions={shelfSorts}
                    data={latest}
                    className="border-t border-border pt-12"
                />
            </main>

            <PublicFooter />
        </div>
    );
}