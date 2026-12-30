'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, Variants } from 'framer-motion';
import { useTheme } from 'next-themes';
import { ScanText, Search, MapPin, Briefcase, ChevronDown } from 'lucide-react';
import Typewriter from '@/components/ui/Typewriter';
import Select from 'react-select';
import { INDUSTRIES, GROUPED_INDUSTRIES } from '@/constants/job.constants';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';

const HERO_WORDS_VI = [
    'Nhân viên kinh doanh',
    'Chuyên viên Marketing',
    'Chuyên viên CSKH',
    'Chuyên viên nhân sự',
    'Kỹ sư phần mềm',
    'Công nhân sản xuất',
    'Chuyên viên tài chính',
    'Chuyên viên kinh doanh BĐS',
    'Kỹ sư xây dựng',
    'Kế toán viên',
    'Kỹ sư sản xuất',
    'Giáo viên',
    'Nhân viên bán hàng',
    'Nhà báo',
    'Kỹ sư điện',
    'Nhân viên Logistics',
    'Chuyên viên tư vấn',
    'Bác sĩ',
    'Nhà thiết kế UI/UX',
    'Quản lý nhà hàng',
    'Kỹ sư môi trường',
    'Tài xế',
    'Biên dịch viên',
    'Luật sư',
    'Chuyên viên',
];

const HERO_WORDS_EN = [
    'Sales Executive',
    'Marketing Specialist',
    'Customer Support Specialist',
    'HR Specialist',
    'Software Engineer',
    'Production Worker',
    'Financial Analyst',
    'Real Estate Agent',
    'Civil Engineer',
    'Accountant',
    'Manufacturing Engineer',
    'Teacher',
    'Sales Representative',
    'Journalist',
    'Electrical Engineer',
    'Logistics Coordinator',
    'Consultant',
    'Doctor',
    'UI/UX Designer',
    'Restaurant Manager',
    'Environmental Engineer',
    'Driver',
    'Translator',
    'Lawyer',
    'Specialist',
];

const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.08 },
    },
};

const fadeUp: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.55,
            ease: 'easeOut',
        },
    },
};

const heroSelectStyles = (isDark = false) => ({
    control: (base: any) => ({
        ...base,
        border: 'none',
        boxShadow: 'none',
        backgroundColor: 'transparent',
        cursor: 'text',
        minHeight: '42px',
    }),
    valueContainer: (base: any) => ({
        ...base,
        padding: '0 8px',
    }),
    input: (base: any) => ({
        ...base,
        color: isDark ? '#f7f5f0' : '#1c201d',
        margin: 0,
        padding: 0,
    }),
    singleValue: (base: any, state: any) => ({
        ...base,
        color:
            !state.data || state.data.value === ''
                ? '#8e8a7f'
                : isDark
                    ? '#f7f5f0'
                    : '#3d423e',
        fontSize: '14px',
        fontWeight: 500,
    }),
    placeholder: (base: any) => ({
        ...base,
        color: '#8e8a7f',
        fontSize: '14px',
        fontWeight: 500,
    }),
    indicatorSeparator: () => ({
        display: 'none',
    }),
    dropdownIndicator: (base: any) => ({
        ...base,
        color: '#8e8a7f',
    }),
    menu: (base: any) => ({
        ...base,
        zIndex: 9999,
        borderRadius: '1rem',
        overflow: 'hidden',
        padding: '8px',
        backgroundColor: isDark ? '#1c201d' : '#ffffff',
        border: `1px solid ${isDark ? '#3d423e' : '#dedbd2'}`,
        boxShadow: isDark
            ? '0 20px 40px rgba(0,0,0,.35)'
            : '0 20px 40px rgba(15,23,42,.12)',
    }),
    menuList: (base: any) => ({
        ...base,
        padding: 0,
    }),
    option: (base: any, state: any) => ({
        ...base,
        backgroundColor: state.isSelected
            ? '#1f4d3a'
            : state.isFocused
                ? isDark
                    ? '#2c312d'
                    : '#eef4f0'
                : 'transparent',
        color: state.isSelected
            ? '#fff'
            : isDark
                ? '#dedbd2'
                : '#3d423e',
        fontSize: '14px',
        fontWeight: 500,
        cursor: 'pointer',
        borderRadius: '0.5rem',
        margin: '2px 0',
    }),
});

interface HeroSectionProps {
    searchQuery: string;
    setSearchQuery: (val: string) => void;
    filters: any;
    setFilters: (val: any) => void;
    filterOptions?: any;
}

export default function HeroSection({
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    filterOptions,
}: HeroSectionProps) {
    const router = useRouter();
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const { t, language } = useTranslation();
    const heroWords = language === 'EN' ? HERO_WORDS_EN : HERO_WORDS_VI;

    const [showLocationPopover, setShowLocationPopover] = useState(false);
    const [mainTab, setMainTab] = useState<'domestic' | 'foreign'>('domestic');
    const [domesticVersion, setDomesticVersion] = useState<'new' | 'old'>('new');
    const [foreignInput, setForeignInput] = useState(filters.foreignLocation || '');
    const [locationSearchKeyword, setLocationSearchKeyword] = useState('');
    const [expandedProvince, setExpandedProvince] = useState<string | null>(null);
    const [subLocations, setSubLocations] = useState<any[]>([]);

    const popoverRef = useRef<HTMLDivElement>(null);

    const locations = filterOptions?.locations || [];
    const activeProvinces = locations.filter((l: any) => l.version === domesticVersion);
    const displayedProvinces = activeProvinces.filter((l: any) =>
        l.name.toLowerCase().includes(locationSearchKeyword.toLowerCase()),
    );

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
                setShowLocationPopover(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleExpandProvince = async (provCode: string) => {
        if (expandedProvince === provCode) {
            setExpandedProvince(null);
            setSubLocations([]);
            return;
        }

        setExpandedProvince(provCode);

        const { systemService } = await import('@/features/system/system.service');
        const subs = await systemService.getSubLocations(provCode);

        setSubLocations(subs.filter((s: any) => s.version === domesticVersion));
    };

    const handleForeignSubmit = () => {
        const value = foreignInput.trim();

        setFilters({
            ...filters,
            foreignLocation: value,
        });

        if (value) {
            setShowLocationPopover(false);
        }
    };

    const selectedLocCount =
        (filters.provinceCodes?.length || 0) +
        (filters.districtCodes?.length || 0) +
        (filters.wardCodes?.length || 0) +
        (filters.foreignLocation ? 1 : 0);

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
        <section className="relative isolate z-30 flex min-h-[88vh] items-center overflow-visible border-b border-line bg-paper px-4 pb-20 pt-28 transition-colors sm:px-6 sm:pb-24 sm:pt-32 md:pt-36">
            <motion.div
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
                className="relative z-20 mx-auto flex w-full max-w-6xl flex-col items-center text-center"
            >
                {/* Eyebrow: what the product does, stated plainly */}
                <motion.div
                    variants={fadeUp}
                    className="mb-7 inline-flex items-center gap-2 rounded-sm border border-line-strong bg-surface px-2.5 py-1 text-xs font-medium text-ink-2"
                >
                    <ScanText className="h-3.5 w-3.5 text-moss" aria-hidden="true" />
                    {t('landing.hero.badge', undefined, 'Nền tảng Tuyển dụng AI thế hệ mới')}
                </motion.div>

                {/* Heading: editorial face, one highlighter mark */}
                <motion.h1
                    variants={fadeUp}
                    className="max-w-5xl font-display text-4xl font-medium leading-[1.08] tracking-[-0.02em] text-ink sm:text-5xl md:text-6xl lg:text-7xl"
                >
                    {t('landing.hero.heading_prefix', undefined, 'Khám phá cơ hội cho')} <br className="hidden sm:block" />
                    <span className="vs-hl">
                        <Typewriter words={heroWords} />
                    </span>
                </motion.h1>

                {/* Description */}
                <motion.p
                    variants={fadeUp}
                    className="mt-6 max-w-xl text-base leading-7 text-ink-2"
                >
                    {t('landing.hero.subtitle', undefined, 'AI giúp kết nối đúng ứng viên với đúng công việc, giảm thao tác thủ công và rút ngắn thời gian tuyển dụng.')}
                </motion.p>

                {/* Search */}
                <motion.div
                    variants={fadeUp}
                    className="relative mt-8 w-full max-w-5xl"
                >
                    <div className="rounded-lg border border-line-strong bg-surface p-2 transition-[border-color,box-shadow] duration-150 focus-within:border-moss focus-within:shadow-[0_0_0_1px_var(--color-moss)]">
                        <div className="flex flex-col md:flex-row md:items-center">
                            {/* Keyword */}
                            <div className="flex min-w-0 flex-[1.35] items-center px-4 py-2.5 md:px-5">
                                <Search className="h-5 w-5 shrink-0 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder={t('landing.hero.keyword_placeholder', undefined, 'Từ khóa, công ty...')}
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                    className="w-full border-none bg-transparent px-3 text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400 dark:text-white"
                                />
                            </div>

                            <div className="mx-4 hidden h-7 w-px bg-slate-200 dark:bg-slate-800 md:block" />

                            {/* Industry */}
                            <div className="flex min-w-0 flex-1 items-center border-t border-slate-100 px-4 py-2 dark:border-slate-800 md:border-t-0 md:px-5">
                                <Briefcase className="h-5 w-5 shrink-0 text-slate-400" />
                                <div className="w-full text-left">
                                    <Select
                                        instanceId="hero-industry-select"
                                        options={[
                                            {
                                                value: '',
                                                label: t('landing.hero.all_industries', undefined, 'Tất cả Ngành'),
                                            },
                                            ...GROUPED_INDUSTRIES,
                                        ]}
                                        value={
                                            INDUSTRIES.find(
                                                (i) => i.value === filters.industry,
                                            ) || {
                                                value: '',
                                                label: t('landing.hero.all_industries', undefined, 'Tất cả Ngành'),
                                            }
                                        }
                                        onChange={(selected: any) =>
                                            setFilters({
                                                ...filters,
                                                industry: selected?.value || '',
                                                skills: [],
                                            })
                                        }
                                        placeholder={t('landing.hero.industry_placeholder', undefined, 'Tất cả Ngành...')}
                                        menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
                                        menuPosition="fixed"
                                        styles={{
                                            ...heroSelectStyles(isDark),
                                            menu: (base: any) => ({
                                                ...heroSelectStyles(isDark).menu(base),
                                                width: '320px',
                                                minWidth: '320px',
                                            }),
                                            menuPortal: (base: any) => ({
                                                ...base,
                                                zIndex: 99999,
                                            }),
                                        }}
                                        isSearchable
                                    />
                                </div>
                            </div>

                            <div className="mx-4 hidden h-7 w-px bg-slate-200 dark:bg-slate-800 md:block" />

                            {/* Location */}
                            <div
                                ref={popoverRef}
                                className="relative flex min-w-0 flex-1 items-center border-t border-slate-100 px-4 py-2 dark:border-slate-800 md:border-t-0 md:px-5"
                            >
                                <MapPin className="h-5 w-5 shrink-0 text-slate-400" />

                                <button
                                    type="button"
                                    onClick={() => setShowLocationPopover(!showLocationPopover)}
                                    className="flex w-full items-center justify-between px-3 py-2 text-left"
                                >
                                    <span
                                        className={`text-sm font-medium ${selectedLocCount > 0
                                            ? 'text-slate-800 dark:text-white'
                                            : 'text-slate-400'
                                            }`}
                                    >
                                        {selectedLocCount > 0
                                            ? t('landing.hero.selected_locations', { count: selectedLocCount }, `Đã chọn ${selectedLocCount} khu vực`)
                                            : t('landing.hero.location_label', undefined, 'Địa điểm')}
                                    </span>

                                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                                </button>

                                {showLocationPopover && (
                                    <div className="absolute left-0 top-[calc(100%+10px)] z-99999 flex w-full min-w-87.5 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-surface text-left shadow-dropdown dark:border-slate-800 dark:bg-surface md:w-87.5">
                                        {/* Tabs */}
                                        <div className="flex border-b border-slate-200 dark:border-slate-800">
                                            <button
                                                type="button"
                                                className={`flex-1 py-3 text-sm font-bold transition-colors ${mainTab === 'domestic'
                                                    ? 'border-b-2 border-primary-600 bg-primary-50/50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400'
                                                    : 'text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'
                                                    }`}
                                                onClick={() => setMainTab('domestic')}
                                            >
                                                {t('jobs.location_popover.domestic', undefined, 'Trong nước')}
                                            </button>

                                            <button
                                                type="button"
                                                className={`flex-1 py-3 text-sm font-bold transition-colors ${mainTab === 'foreign'
                                                    ? 'border-b-2 border-primary-600 bg-primary-50/50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400'
                                                    : 'text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'
                                                    }`}
                                                onClick={() => setMainTab('foreign')}
                                            >
                                                {t('jobs.location_popover.foreign', undefined, 'Nước ngoài')}
                                            </button>
                                        </div>

                                        {/* Domestic */}
                                        {mainTab === 'domestic' && (
                                            <div className="flex h-95 flex-col p-3">
                                                <div className="mb-3 flex shrink-0 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                                                    <button
                                                        type="button"
                                                        className={`flex-1 rounded-lg py-1.5 text-xs font-bold transition-colors ${domesticVersion === 'new'
                                                            ? 'bg-white text-slate-800 shadow-sm dark:bg-slate-700 dark:text-white'
                                                            : 'text-slate-500 dark:text-slate-400'
                                                            }`}
                                                        onClick={() => {
                                                            setDomesticVersion('new');
                                                            setExpandedProvince(null);
                                                            setSubLocations([]);
                                                        }}
                                                    >
                                                        {t('jobs.location_popover.domestic_new', undefined, 'Mới (Tỉnh → Xã)')}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className={`flex-1 rounded-lg py-1.5 text-xs font-bold transition-colors ${domesticVersion === 'old'
                                                            ? 'bg-white text-slate-800 shadow-sm dark:bg-slate-700 dark:text-white'
                                                            : 'text-slate-500 dark:text-slate-400'
                                                            }`}
                                                        onClick={() => {
                                                            setDomesticVersion('old');
                                                            setExpandedProvince(null);
                                                            setSubLocations([]);
                                                        }}
                                                    >
                                                        {t('jobs.location_popover.domestic_old', undefined, 'Cũ (Tỉnh → Huyện)')}
                                                    </button>
                                                </div>

                                                <input
                                                    type="text"
                                                    placeholder={t('landing.hero.search_province_placeholder', undefined, 'Tìm nhanh Tỉnh/Thành phố...')}
                                                    value={locationSearchKeyword}
                                                    onChange={(e) => setLocationSearchKeyword(e.target.value)}
                                                    className="mb-3 w-full shrink-0 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400 focus:border-primary-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                                />

                                                <div className="custom-scrollbar flex-1 space-y-2 overflow-y-auto pr-2">
                                                    {displayedProvinces.map((prov: any) => (
                                                        <div
                                                            key={prov.code}
                                                            className="overflow-hidden rounded-xl border border-slate-100 shadow-sm dark:border-slate-800"
                                                        >
                                                            <div className="flex items-center justify-between p-2.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60">
                                                                <label className="flex flex-1 cursor-pointer items-center gap-3">
                                                                    <input
                                                                        type="checkbox"
                                                                        className="h-4 w-4 cursor-pointer rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                                                                        checked={filters.provinceCodes?.includes(prov.code)}
                                                                        onChange={() => {
                                                                            const isChecked =
                                                                                filters.provinceCodes?.includes(prov.code);

                                                                            const newCodes = isChecked
                                                                                ? filters.provinceCodes.filter(
                                                                                    (c: string) => c !== prov.code,
                                                                                )
                                                                                : [
                                                                                    ...(filters.provinceCodes || []),
                                                                                    prov.code,
                                                                                ];

                                                                            setFilters({
                                                                                ...filters,
                                                                                provinceCodes: newCodes,
                                                                            });
                                                                        }}
                                                                    />
                                                                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                                                                        {prov.name}
                                                                    </span>
                                                                </label>

                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleExpandProvince(prov.code)}
                                                                    className="rounded-lg bg-slate-100 p-1.5 text-slate-400 transition-colors hover:text-primary-500 dark:bg-slate-800"
                                                                >
                                                                    <ChevronDown
                                                                        className={`h-4 w-4 transition-transform ${expandedProvince === prov.code
                                                                            ? 'rotate-180'
                                                                            : ''
                                                                            }`}
                                                                    />
                                                                </button>
                                                            </div>

                                                            {expandedProvince === prov.code && (
                                                                <div className="max-h-48 space-y-1.5 overflow-y-auto border-t border-slate-100 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-900/60">
                                                                    {subLocations.length > 0 ? (
                                                                        subLocations.map((sub) => {
                                                                            const isOld =
                                                                                domesticVersion === 'old';

                                                                            const isChecked = isOld
                                                                                ? filters.districtCodes?.includes(sub.code)
                                                                                : filters.wardCodes?.includes(sub.code);

                                                                            return (
                                                                                <label
                                                                                    key={sub.code}
                                                                                    className="flex cursor-pointer items-center gap-3 rounded-lg p-2 pl-8 transition-colors hover:bg-white dark:hover:bg-slate-800"
                                                                                >
                                                                                    <input
                                                                                        type="checkbox"
                                                                                        className="h-3.5 w-3.5 cursor-pointer rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                                                                                        checked={isChecked}
                                                                                        onChange={() => {
                                                                                            const newProvCodes =
                                                                                                filters.provinceCodes?.filter(
                                                                                                    (c: string) =>
                                                                                                        c !== prov.code,
                                                                                                ) || [];

                                                                                            if (isOld) {
                                                                                                const newCodes = isChecked
                                                                                                    ? filters.districtCodes.filter(
                                                                                                        (c: string) =>
                                                                                                            c !== sub.code,
                                                                                                    )
                                                                                                    : [
                                                                                                        ...(filters.districtCodes || []),
                                                                                                        sub.code,
                                                                                                    ];

                                                                                                setFilters({
                                                                                                    ...filters,
                                                                                                    districtCodes: newCodes,
                                                                                                    provinceCodes: newProvCodes,
                                                                                                });
                                                                                            } else {
                                                                                                const newCodes = isChecked
                                                                                                    ? filters.wardCodes.filter(
                                                                                                        (c: string) =>
                                                                                                            c !== sub.code,
                                                                                                    )
                                                                                                    : [
                                                                                                        ...(filters.wardCodes || []),
                                                                                                        sub.code,
                                                                                                    ];

                                                                                                setFilters({
                                                                                                    ...filters,
                                                                                                    wardCodes: newCodes,
                                                                                                    provinceCodes: newProvCodes,
                                                                                                });
                                                                                            }
                                                                                        }}
                                                                                    />
                                                                                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                                                                                        {sub.name}
                                                                                    </span>
                                                                                </label>
                                                                            );
                                                                        })
                                                                    ) : (
                                                                        <div className="py-3 text-center text-xs font-medium text-slate-400">
                                                                            {t('jobs.location_popover.loading_regions', undefined, 'Đang tải...')}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}

                                                    {displayedProvinces.length === 0 && (
                                                        <div className="py-4 text-center text-xs font-medium text-slate-400">
                                                            {t('jobs.location_popover.no_location_found', undefined, 'Không tìm thấy địa điểm')}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        {/* Foreign */}
                                        {mainTab === 'foreign' && (
                                            <div className="flex h-72 flex-col p-4">
                                                <p className="mb-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                                                    {t('landing.hero.foreign_instruction', undefined, 'Nhập tên quốc gia hoặc khu vực làm việc ở nước ngoài:')}
                                                </p>

                                                <input
                                                    type="text"
                                                    placeholder={t('landing.hero.foreign_placeholder', undefined, 'VD: Nhật Bản, Mỹ, Singapore...')}
                                                    value={foreignInput}
                                                    onChange={(e) => setForeignInput(e.target.value)}
                                                    onKeyDown={(e) =>
                                                        e.key === 'Enter' && handleForeignSubmit()
                                                    }
                                                    className="mb-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={handleForeignSubmit}
                                                    className="w-full rounded-xl bg-primary-600 py-2.5 font-bold text-white shadow-md shadow-primary-500/20 transition-colors hover:bg-primary-700"
                                                >
                                                    {t('jobs.location_popover.confirm', undefined, 'Xác nhận')}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Search */}
                            <button
                                type="button"
                                onClick={handleSearch}
                                className="mt-1 flex w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-button-primary-bg px-7 py-3.5 text-sm font-bold text-button-primary-text shadow-md shadow-primary-500/20 transition-all hover:bg-button-primary-hover hover:shadow-lg md:mt-0 md:w-auto md:rounded-full"
                            >
                                <Search className="h-4 w-4" />
                                {t('landing.hero.search_btn', undefined, 'Tìm việc')}
                            </button>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </section>
    );
}