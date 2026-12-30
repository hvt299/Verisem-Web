'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Search, MapPin, Briefcase, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import EvidencePreview from './EvidencePreview';
import Select from 'react-select';
import { INDUSTRIES, GROUPED_INDUSTRIES } from '@/constants/job.constants';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';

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
        color: isDark ? '#f6f8fb' : '#161f33',
        margin: 0,
        padding: 0,
    }),
    singleValue: (base: any, state: any) => ({
        ...base,
        color:
            !state.data || state.data.value === ''
                ? 'var(--color-text-subtle)'
                : isDark
                    ? '#f6f8fb'
                    : '#313b50',
        fontSize: '14px',
        fontWeight: 500,
    }),
    placeholder: (base: any) => ({
        ...base,
        color: 'var(--color-text-subtle)',
        fontSize: '14px',
        fontWeight: 500,
    }),
    indicatorSeparator: () => ({
        display: 'none',
    }),
    dropdownIndicator: (base: any) => ({
        ...base,
        color: 'var(--color-text-subtle)',
    }),
    menu: (base: any) => ({
        ...base,
        zIndex: 9999,
        borderRadius: '12px',
        overflow: 'hidden',
        padding: '8px',
        backgroundColor: isDark ? '#161f33' : '#ffffff',
        border: `1px solid ${isDark ? '#313b50' : '#dee3eb'}`,
        boxShadow: isDark
            ? '0 12px 28px rgba(0,0,0,.35)'
            : '0 12px 28px rgba(22,31,51,.10)',
    }),
    menuList: (base: any) => ({
        ...base,
        padding: 0,
    }),
    option: (base: any, state: any) => ({
        ...base,
        backgroundColor: state.isSelected
            ? '#2457d6'
            : state.isFocused
                ? isDark
                    ? '#222c42'
                    : '#f1f5fe'
                : 'transparent',
        color: state.isSelected
            ? '#fff'
            : isDark
                ? '#dee3eb'
                : '#313b50',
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
    const { t } = useTranslation();
    const suggestions = [1, 2, 3, 4].map((n) => t(`landing.hero.suggest${n}`));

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
                                <div className="w-full text-left">
                                    <Select aria-label={t('landing.hero.industry_placeholder', undefined, 'Ngành nghề')}
                                        instanceId="hero-industry-select"
                                        options={[
                                            {
                                                value: '',
                                                label: t('landing.hero.all_industries', undefined, 'Tất cả ngành'),
                                            },
                                            ...GROUPED_INDUSTRIES,
                                        ]}
                                        value={
                                            INDUSTRIES.find(
                                                (i) => i.value === filters.industry,
                                            ) || {
                                                value: '',
                                                label: t('landing.hero.all_industries', undefined, 'Tất cả ngành'),
                                            }
                                        }
                                        onChange={(selected: any) =>
                                            setFilters({
                                                ...filters,
                                                industry: selected?.value || '',
                                                skills: [],
                                            })
                                        }
                                        placeholder={t('landing.hero.industry_placeholder', undefined, 'Tất cả ngành...')}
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
                                <MapPin className="h-5 w-5 shrink-0 text-slate-500 dark:text-slate-400" />

                                <button
                                    type="button"
                                    onClick={() => setShowLocationPopover(!showLocationPopover)}
                                    className="flex w-full items-center justify-between px-3 py-2 text-left"
                                >
                                    <span
                                        className={`text-sm font-medium ${selectedLocCount > 0
                                            ? 'text-slate-800 dark:text-white'
                                            : 'text-slate-500 dark:text-slate-400'
                                            }`}
                                    >
                                        {selectedLocCount > 0
                                            ? t('landing.hero.selected_locations', { count: selectedLocCount }, `Đã chọn ${selectedLocCount} khu vực`)
                                            : t('landing.hero.location_label', undefined, 'Địa điểm')}
                                    </span>

                                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />
                                </button>

                                {showLocationPopover && (
                                    <div className="absolute left-0 top-[calc(100%+10px)] z-99999 flex w-full min-w-87.5 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-surface text-left shadow-dropdown dark:border-slate-800 dark:bg-surface md:w-87.5">
                                        {/* Tabs */}
                                        <div className="flex border-b border-slate-200 dark:border-slate-800">
                                            <button
                                                type="button"
                                                className={`flex-1 py-3 text-sm font-semibold transition-colors ${mainTab === 'domestic'
                                                    ? 'border-b-2 border-primary-600 bg-primary-50/50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400'
                                                    : 'text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'
                                                    }`}
                                                onClick={() => setMainTab('domestic')}
                                            >
                                                {t('jobs.location_popover.domestic', undefined, 'Trong nước')}
                                            </button>

                                            <button
                                                type="button"
                                                className={`flex-1 py-3 text-sm font-semibold transition-colors ${mainTab === 'foreign'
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
                                                        className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors ${domesticVersion === 'new'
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
                                                        className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors ${domesticVersion === 'old'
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
                                                    placeholder={t('landing.hero.search_province_placeholder', undefined, 'Tìm nhanh tỉnh/thành phố...')}
                                                    value={locationSearchKeyword}
                                                    onChange={(e) => setLocationSearchKeyword(e.target.value)}
                                                    className="mb-3 w-full shrink-0 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm font-medium text-slate-800 outline-none placeholder:text-slate-500 focus:border-primary-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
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
                                                                        className="h-4 w-4 cursor-pointer rounded border-slate-300 text-primary-600 dark:text-primary-400 focus:ring-primary-500"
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
                                                                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                                                                        {prov.name}
                                                                    </span>
                                                                </label>

                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleExpandProvince(prov.code)}
                                                                    className="rounded-lg bg-slate-100 p-1.5 text-slate-500 dark:text-slate-400 transition-colors hover:text-primary-500 dark:bg-slate-800"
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
                                                                                        className="h-3.5 w-3.5 cursor-pointer rounded border-slate-300 text-primary-600 dark:text-primary-400 focus:ring-primary-500"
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
                                                                        <div className="py-3 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
                                                                            {t('jobs.location_popover.loading_regions', undefined, 'Đang tải...')}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}

                                                    {displayedProvinces.length === 0 && (
                                                        <div className="py-4 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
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
                                                    className="mb-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-800 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={handleForeignSubmit}
                                                    className="w-full rounded-xl bg-primary-600 py-2.5 font-semibold text-white shadow-md transition-colors hover:bg-primary-700"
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