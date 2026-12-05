'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { PublicJobsQuery, PublicJobsSort } from '@/features/job/job.service';
import { usePublicJobsPage } from '@/features/job/usePublicJobsPage';
import { systemService } from '@/features/system/system.service';
import { Company } from '@/types';
import JobSearchBar from '@/components/jobs/JobSearchBar';
import JobCard from '@/components/jobs/JobCard';
import { Briefcase, Loader2, LayoutGrid, List, XCircle, ChevronLeft, ChevronRight, Flame, Clock3 } from 'lucide-react';

import PublicHeader from '@/components/layout/PublicHeader';
import PublicFooter from '@/components/layout/PublicFooter';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { HotJobItem } from '@/components/landing/HotJobsSection';
import { LatestJobItem } from '@/components/landing/LatestJobsSection';
import { ROUTES } from '@/constants/routes';
import apiClient from '@/lib/api-client';
import { motion } from 'framer-motion';
import Image from 'next/image';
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
                const [companiesData, locationsRes] = await Promise.all([
                    apiClient.get('/companies/public/list').then(res => res.data),
                    systemService.getLocations()
                ]);
                const companyList: Company[] = Array.isArray(companiesData) ? companiesData : companiesData?.items || [];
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
            <div className="relative pt-32 pb-24 md:pt-40 md:pb-32 border-b border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-950">
                {/* Background image - giống HeroSection */}
                <div className="absolute inset-0">
                    <Image
                        src="/images/job-bg.jpg"
                        alt=""
                        fill
                        priority
                        sizes="100vw"
                        className="object-cover object-center opacity-[0.22] dark:opacity-[0.22]"
                    />

                    {/* Light mode overlay */}
                    <div className="absolute inset-0 bg-linear-to-b from-background/45 via-background/70 to-background/95 dark:hidden" />

                    {/* Dark mode overlay */}
                    <div className="absolute inset-0 hidden bg-linear-to-b from-[#020617]/55 dark:block" />

                    {/* Dark mode color tint */}
                    <div className="absolute inset-0 hidden bg-blue-950/20 mix-blend-multiply dark:block" />
                </div>

                {/* Primary glow */}
                <div className="absolute left-1/2 top-[-12%] h-130 w-205 -translate-x-1/2 rounded-full bg-primary-500/10 blur-[140px] dark:bg-primary-500/10" />

                {/* Soft side glows */}
                <div className="absolute left-[-15%] top-[20%] h-105 w-105 rounded-full bg-primary-400/4.5 blur-[120px] dark:bg-primary-500/6" />

                <div className="absolute right-[-15%] top-[30%] h-105 w-105 rounded-full bg-blue-300/4 blur-[120px] dark:bg-blue-500/5" />

                {/* Bottom fade */}
                <div className="absolute inset-x-0 bottom-0 h-48 bg-linear-to-t from-background via-background/65 to-transparent" />

                <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
                    <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm border border-blue-200 dark:border-blue-800/50">
                        <Briefcase className="w-8 h-8" />
                    </div>
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight mb-4">
                        {t('jobs.title_prefix', undefined, 'Khám phá')}{' '}<span className="text-transparent bg-clip-text bg-linear-to-r from-primary-600 to-primary-400">{t('jobs.title_highlight', undefined, 'công việc mơ ước')}</span>
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium text-lg max-w-2xl mx-auto">
                        {latest.total > 0
                            ? t('jobs.hero_subtitle', { count: latest.total }, `Hơn ${latest.total} cơ hội việc làm từ các doanh nghiệp hàng đầu đang chờ đón bạn.`)
                            : t('jobs.hero_subtitle_thousands', undefined, 'Hàng ngàn cơ hội việc làm từ các doanh nghiệp hàng đầu đang chờ đón bạn.')}
                    </p>
                </div>
            </div>

            <main className="flex-1 max-w-350 mx-auto px-4 sm:px-6 w-full py-10 -mt-12 sm:-mt-14 relative z-10 flex flex-col gap-16">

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
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                                {t('jobs.found_results', { count: results.total }, `Tìm thấy ${results.total} vị trí phù hợp`)}
                            </span>

                            <div className="flex items-center gap-4">
                                {activeFiltersCount > 0 && (
                                    <button onClick={clearFilters} className="text-rose-500 font-bold hover:underline hidden md:block">
                                        {t('jobs.filters.clear_count', { count: activeFiltersCount }, `Xóa (${activeFiltersCount}) bộ lọc`)}
                                    </button>
                                )}
                                <div className="flex items-center gap-2 border-r border-slate-200 dark:border-slate-700 pr-4">
                                    <label className="font-bold hidden sm:block">{t('jobs.sort.label', undefined, 'Sắp xếp:')}</label>
                                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value as PublicJobsSort)} className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500 transition-colors cursor-pointer">
                                        <option value="newest">{t('jobs.sort.newest', undefined, 'Mới nhất')}</option>
                                        <option value="oldest">{t('jobs.sort.oldest', undefined, 'Cũ nhất')}</option>
                                        <option value="salary_high">{t('jobs.sort.salary_high', undefined, 'Lương cao nhất')}</option>
                                        <option value="salary_low">{t('jobs.sort.salary_low', undefined, 'Lương thấp nhất')}</option>
                                    </select>
                                </div>
                                <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                                    <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-lg flex items-center justify-center transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-400' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`} title={t('jobs.grid_view', undefined, 'Lưới')}>
                                        <LayoutGrid className="w-5 h-5" />
                                    </button>
                                    <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-lg flex items-center justify-center transition-all ${viewMode === 'list' ? 'bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-400' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`} title={t('jobs.list_view', undefined, 'Danh sách')}>
                                        <List className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center py-20 text-blue-500">
                                <Loader2 className="w-10 h-10 animate-spin mb-4" />
                                <p className="text-slate-500 font-medium">{t('jobs.loading_jobs', undefined, 'Đang tải việc làm...')}</p>
                            </div>
                        ) : results.jobs.length === 0 ? (
                            <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center">
                                <XCircle className="w-12 h-12 text-slate-300 dark:text-slate-600 mb-4" />
                                <p className="text-slate-500 font-medium mb-4">{t('jobs.no_results', undefined, 'Không tìm thấy việc làm phù hợp với tiêu chí lọc.')}</p>
                                <button onClick={clearFilters} className="px-6 py-2.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl font-bold hover:bg-blue-100 transition-colors">
                                    {t('jobs.filters.clear_all', undefined, 'Xóa bộ lọc')}
                                </button>
                            </div>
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
                                        <button disabled={currentPage === 1} onClick={() => handlePageChange(currentPage - 1)} className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 hover:bg-blue-50 hover:text-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                            <ChevronLeft className="w-5 h-5" />
                                        </button>
                                        <span className="text-sm font-bold text-slate-600 dark:text-slate-400">
                                            <span className="text-blue-600 dark:text-blue-400">{currentPage}</span> / {totalResultPages}
                                        </span>
                                        <button disabled={currentPage >= totalResultPages} onClick={() => handlePageChange(currentPage + 1)} className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 hover:bg-blue-50 hover:text-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                            <ChevronRight className="w-5 h-5" />
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>

                </div>

                {/* ================= PHẦN 2: VIỆC LÀM HOT ================= */}
                {hot.total > 0 && (
                    <div className="w-full border-t border-slate-200 pt-16 dark:border-slate-800">
                        <div className="group/shop relative overflow-hidden rounded-2xl border border-orange-200/70 bg-linear-to-br from-orange-50/40 via-white to-rose-50/30 shadow-sm transition-all duration-500 hover:border-orange-300 hover:shadow-xl hover:shadow-orange-500/10 dark:border-orange-500/20 dark:bg-linear-to-br dark:from-slate-900 dark:via-slate-900 dark:to-orange-950/20 dark:hover:border-orange-500/40">

                            {/* Background animation */}
                            <motion.div
                                className="pointer-events-none absolute -left-32 top-0 h-40 w-72 rounded-full bg-orange-400/10 blur-3xl"
                                animate={{
                                    x: [0, 100, 0],
                                    opacity: [0.3, 0.6, 0.3]
                                }}
                                transition={{
                                    duration: 7,
                                    repeat: Infinity,
                                    ease: 'easeInOut'
                                }}
                            />

                            <motion.div
                                className="pointer-events-none absolute -right-32 bottom-0 h-40 w-72 rounded-full bg-rose-400/10 blur-3xl"
                                animate={{
                                    x: [0, -100, 0],
                                    opacity: [0.2, 0.5, 0.2]
                                }}
                                transition={{
                                    duration: 8,
                                    repeat: Infinity,
                                    ease: 'easeInOut'
                                }}
                            />

                            {/* Header */}
                            <div className="relative z-10 border-b border-orange-100/70 px-5 py-5 dark:border-slate-800 md:px-6">
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <motion.div
                                            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-orange-400 to-rose-500 text-white shadow-lg shadow-orange-500/25"
                                            animate={{
                                                scale: [1, 1.05, 0.98, 1.04, 1],
                                                rotate: [0, -2, 2, -1, 0]
                                            }}
                                            transition={{
                                                duration: 1.8,
                                                repeat: Infinity,
                                                ease: 'easeInOut'
                                            }}
                                        >
                                            <motion.div
                                                className="absolute inset-0 rounded-xl bg-orange-400/40 blur-md"
                                                animate={{
                                                    opacity: [0.3, 0.7, 0.35, 0.65, 0.3],
                                                    scale: [0.9, 1.15, 0.95, 1.1, 0.9]
                                                }}
                                                transition={{
                                                    duration: 1.5,
                                                    repeat: Infinity,
                                                    ease: 'easeInOut'
                                                }}
                                            />

                                            <Flame className="relative z-10 h-6 w-6 fill-current" />
                                        </motion.div>

                                        <div className="min-w-0">
                                            <h2 className="truncate text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white md:text-2xl">
                                                {t('landing.hot_jobs.title_prefix', undefined, 'Việc Làm')}{' '}
                                                <span className="bg-linear-to-r from-orange-400 via-orange-500 to-rose-500 bg-clip-text text-transparent">
                                                    {t('landing.hot_jobs.title_highlight', undefined, 'Hot')}
                                                </span>
                                            </h2>

                                            <p className="mt-0.5 hidden text-sm text-slate-400 sm:block">
                                                {t('landing.hot_jobs.subtitle', undefined, 'Những vị trí có mức đãi ngộ tốt nhất đang chờ đón bạn.')}
                                            </p>
                                        </div>
                                    </div>

                                    <Link
                                        href={`${ROUTES.PUBLIC_JOBS}?jobType=hot`}
                                        className="flex shrink-0 items-center gap-1 text-sm font-bold text-orange-600 transition-colors hover:text-orange-700 dark:text-orange-500 dark:hover:text-orange-400"
                                    >
                                        {t('landing.hot_jobs.view_all', undefined, 'Xem tất cả')}
                                        <ChevronRight className="h-4 w-4" />
                                    </Link>
                                </div>

                                {/* Filter */}
                                <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-orange-50/60 px-4 py-2.5 dark:bg-orange-500/5">
                                    <div className="flex min-w-0 items-center gap-2">
                                        <span className="hidden shrink-0 text-sm font-medium text-slate-500 sm:inline dark:text-slate-400">
                                            {t('landing.hot_jobs.sort_by', undefined, 'Sắp xếp theo:')}
                                        </span>

                                        <select value={hotSort} onChange={(e) => setHotSort(e.target.value as PublicJobsSort)} className="h-9 cursor-pointer rounded-lg border border-orange-100 bg-white px-3 text-sm font-bold text-slate-700 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                                            <option value="newest">{t('landing.hot_jobs.sort_latest', undefined, 'Mới cập nhật')}</option>
                                            <option value="salary_high">{t('landing.hot_jobs.sort_salary', undefined, 'Lương cao nhất')}</option>
                                        </select>
                                    </div>

                                    <span className="shrink-0 text-sm font-medium text-slate-400">
                                        {t('landing.hot_jobs.jobs_count', { count: hot.total }, `${hot.total} việc làm`)}
                                    </span>
                                </div>
                            </div>

                            {/* Jobs */}
                            <div className="relative z-10 bg-linear-to-b from-transparent via-orange-50/10 to-orange-50/20 p-5 dark:via-orange-950/5 dark:to-orange-950/10 md:p-6">
                                <motion.div
                                    key={`${hot.page}-${hotSort}`}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ duration: 0.3 }}
                                    className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                                >
                                    {hot.jobs.map(job => (
                                        <HotJobItem key={job.id} job={job} />
                                    ))}
                                </motion.div>

                                {/* Pagination */}
                                {hot.totalPages > 1 && (
                                    <div className="mt-6 flex justify-center">
                                        <div className="flex items-center gap-1 rounded-full border border-orange-100 bg-orange-50/60 p-1 dark:border-slate-800 dark:bg-slate-800/70">
                                            <button
                                                disabled={hot.page === 1}
                                                onClick={() => hot.setPage(hot.page - 1)}
                                                className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-white hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-30 dark:hover:bg-slate-700"
                                            >
                                                <ChevronLeft className="h-4 w-4" />
                                            </button>

                                            <div className="min-w-16 px-2 text-center text-sm font-bold text-slate-500 dark:text-slate-400">
                                                <span className="text-orange-600 dark:text-orange-500">{hot.page}</span>
                                                <span className="mx-1">/</span>
                                                {hot.totalPages}
                                            </div>

                                            <button
                                                disabled={hot.page >= hot.totalPages}
                                                onClick={() => hot.setPage(hot.page + 1)}
                                                className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-white hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-30 dark:hover:bg-slate-700"
                                            >
                                                <ChevronRight className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* ================= PHẦN 3: VIỆC LÀM MỚI NHẤT ================= */}
                <div className="w-full border-t border-slate-200 pt-16 dark:border-slate-800">
                    <div className="group/shop relative overflow-hidden rounded-2xl border border-blue-100 bg-linear-to-br from-blue-50/40 via-white to-cyan-50/30 shadow-sm transition-all duration-500 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-500/5 dark:border-blue-500/15 dark:bg-linear-to-br dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/10">

                        {/* Background animation nhẹ */}
                        <motion.div
                            className="pointer-events-none absolute -left-32 top-0 h-36 w-72 rounded-full bg-blue-400/5 blur-3xl"
                            animate={{
                                x: [0, 80, 0],
                                opacity: [0.3, 0.5, 0.3]
                            }}
                            transition={{
                                duration: 8,
                                repeat: Infinity,
                                ease: 'easeInOut'
                            }}
                        />

                        <motion.div
                            className="pointer-events-none absolute -right-32 bottom-0 h-36 w-72 rounded-full bg-cyan-400/5 blur-3xl"
                            animate={{
                                x: [0, -70, 0],
                                opacity: [0.2, 0.4, 0.2]
                            }}
                            transition={{
                                duration: 9,
                                repeat: Infinity,
                                ease: 'easeInOut'
                            }}
                        />

                        {/* Header */}
                        <div className="relative z-10 border-b border-blue-100/70 px-5 py-5 dark:border-slate-800 md:px-6">
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex min-w-0 items-center gap-3">
                                    <motion.div
                                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"
                                        animate={{
                                            y: [0, -2, 0],
                                            scale: [1, 1.02, 1]
                                        }}
                                        transition={{
                                            duration: 3,
                                            repeat: Infinity,
                                            ease: 'easeInOut'
                                        }}
                                    >
                                        <Clock3 className="h-5 w-5" />
                                    </motion.div>

                                    <div className="min-w-0">
                                        <h2 className="truncate text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white md:text-2xl">
                                            {t('landing.latest_jobs.title_prefix', undefined, 'Việc Làm')}{' '}
                                            <span className="bg-linear-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
                                                {t('landing.latest_jobs.title_highlight', undefined, 'Mới Nhất')}
                                            </span>
                                        </h2>

                                        <p className="mt-0.5 hidden text-sm text-slate-400 sm:block">
                                            {t('landing.latest_jobs.subtitle', undefined, 'Cập nhật liên tục hàng ngàn cơ hội từ các doanh nghiệp hàng đầu.')}
                                        </p>
                                    </div>
                                </div>

                                <Link
                                    href={ROUTES.PUBLIC_JOBS}
                                    className="flex shrink-0 items-center gap-1 text-sm font-bold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                                >
                                    {t('landing.latest_jobs.view_all', undefined, 'Xem tất cả')}
                                    <ChevronRight className="h-4 w-4" />
                                </Link>
                            </div>

                            {/* Filter */}
                            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-blue-50/60 px-4 py-2.5 dark:bg-blue-500/5">
                                <div className="flex min-w-0 items-center gap-2">
                                    <span className="hidden shrink-0 text-sm font-medium text-slate-500 sm:inline dark:text-slate-400">
                                        {t('landing.latest_jobs.sort_by', undefined, 'Sắp xếp theo:')}
                                    </span>

                                    <select value={latestSort} onChange={(e) => setLatestSort(e.target.value as PublicJobsSort)} className="h-9 cursor-pointer rounded-lg border border-blue-100 bg-white px-3 text-sm font-bold text-slate-700 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                                        <option value="newest">{t('landing.latest_jobs.sort_latest', undefined, 'Mới nhất')}</option>
                                        <option value="salary_high">{t('landing.latest_jobs.sort_salary', undefined, 'Lương cao nhất')}</option>
                                    </select>
                                </div>

                                <span className="shrink-0 text-sm font-medium text-slate-400">
                                    {t('landing.latest_jobs.jobs_count', { count: latest.total }, `${latest.total} việc làm`)}
                                </span>
                            </div>
                        </div>

                        {/* Jobs */}
                        <div className="relative z-10 bg-linear-to-b from-transparent via-blue-50/10 to-blue-50/20 p-5 dark:via-blue-950/5 dark:to-blue-950/10 md:p-6">
                            <motion.div
                                key={`${latest.page}-${latestSort}`}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.3 }}
                                className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                            >
                                {latest.jobs.map(job => (
                                    <LatestJobItem key={job.id} job={job} />
                                ))}
                            </motion.div>

                            {/* Pagination */}
                            {latest.totalPages > 1 && (
                                <div className="mt-6 flex justify-center">
                                    <div className="flex items-center gap-1 rounded-full border border-blue-100 bg-blue-50/60 p-1 dark:border-slate-800 dark:bg-slate-800/70">
                                        <button
                                            disabled={latest.page === 1}
                                            onClick={() => latest.setPage(latest.page - 1)}
                                            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-white hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-30 dark:hover:bg-slate-700"
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                        </button>

                                        <div className="min-w-16 px-2 text-center text-sm font-bold text-slate-500 dark:text-slate-400">
                                            <span className="text-blue-600 dark:text-blue-400">{latest.page}</span>
                                            <span className="mx-1">/</span>
                                            {latest.totalPages}
                                        </div>

                                        <button
                                            disabled={latest.page >= latest.totalPages}
                                            onClick={() => latest.setPage(latest.page + 1)}
                                            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-white hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-30 dark:hover:bg-slate-700"
                                        >
                                            <ChevronRight className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

            </main>

            <PublicFooter />
        </div>
    );
}