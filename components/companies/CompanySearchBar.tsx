'use client';

import { useState } from 'react';
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import IndustryPicker from '@/components/pickers/IndustryPicker';
import LocationPicker from '@/components/pickers/LocationPicker';
import { COMPANY_SIZES } from '@/constants/company.constants';
import { useTranslation } from '@/store/useLanguageStore';

interface CompanySearchBarProps {
    searchQuery: string;
    onSearchChange: (query: string) => void;
    filters: any;
    onFiltersChange: (filters: any) => void;
    onClearFilters: () => void;
    activeFiltersCount: number;
}

export default function CompanySearchBar({
    searchQuery,
    onSearchChange,
    filters,
    onFiltersChange,
    onClearFilters,
    activeFiltersCount
}: CompanySearchBarProps) {
    const { t } = useTranslation();
    const [showFilters, setShowFilters] = useState(false);

    const quickSizeChips = [
        { value: '', label: t('companies.chips.size_all', undefined, 'Tất cả quy mô') },
        { value: '1-50', label: t('companies.chips.size_1_50', undefined, '1 - 50') },
        { value: '51-200', label: t('companies.chips.size_51_200', undefined, '51 - 200') },
        { value: '201-1000', label: t('companies.chips.size_201_1000', undefined, '201 - 1000') },
        { value: '1000+', label: t('companies.chips.size_1000_plus', undefined, '1000+ nhân sự') },
    ];

    const quickPopularIndustries = [
        { value: 'it', label: t('companies.chips.ind_it', undefined, 'CNTT / Phần mềm') },
        { value: 'marketing', label: t('companies.chips.ind_marketing', undefined, 'Marketing / PR') },
        { value: 'finance', label: t('companies.chips.ind_finance', undefined, 'Tài chính / Ngân hàng') },
        { value: 'sales', label: t('companies.chips.ind_sales', undefined, 'Kinh doanh') },
    ];

    return (
        <div className="bg-white dark:bg-slate-900/60 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm transition-all hover:shadow-md">
            {/* 1. Thanh Tìm kiếm Chính */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 w-4.5 h-4.5" />
                <input
                    type="text"
                    placeholder={t('companies.search_placeholder') || "Tìm theo tên doanh nghiệp, lĩnh vực..."}
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="w-full pl-11 pr-10 py-3.5 border border-slate-200 dark:border-slate-700/80 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium text-sm"
                />
                {searchQuery && (
                    <button
                        type="button"
                        onClick={() => onSearchChange('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-200/50 dark:hover:bg-slate-700/50 transition-colors"
                        aria-label={t('common.actions.clear_keyword', undefined, 'Xóa từ khóa')}
                    >
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>

            {/* 2. Thanh Tác vụ Lọc Nhanh */}
            <div className="mt-3.5 flex items-center justify-between gap-2">
                <button
                    type="button"
                    onClick={() => setShowFilters(!showFilters)}
                    className={`flex-1 inline-flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border ${
                        showFilters
                            ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800/60'
                            : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                >
                    <span className="flex items-center gap-1.5">
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>{t('companies.filter.title') || 'Bộ lọc công ty'}</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                        {activeFiltersCount > 0 && (
                            <span className="bg-blue-600 text-white text-[11px] px-1.5 py-0.2 rounded-full font-bold">
                                {activeFiltersCount}
                            </span>
                        )}
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showFilters ? 'rotate-180' : ''}`} />
                    </div>
                </button>

                {activeFiltersCount > 0 && (
                    <button
                        type="button"
                        onClick={onClearFilters}
                        className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 rounded-xl border border-rose-200 dark:border-rose-900/40 transition-colors"
                        title={t('common.actions.clear_filters', undefined, 'Xóa tất cả bộ lọc')}
                    >
                        <X className="w-3.5 h-3.5" />
                        <span>{t('companies.clear_filters') || 'Xóa'} ({activeFiltersCount})</span>
                    </button>
                )}
            </div>

            {/* 3. Danh sách Bộ Lọc Chi Tiết (Hiển thị đa dạng input: Chips/Pills, Select) */}
            {showFilters && (
                <div className="flex flex-col gap-5 mt-5 pt-5 border-t border-slate-100 dark:border-slate-800 animate-in fade-in slide-in-from-top-3">

                    {/* QUY MÔ DOANH NGHIỆP - DẠNG CHIPS CHỌN NHANH */}
                    <div className="w-full">
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                            {t('companies.filter.size') || 'Quy mô nhân sự'}
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                            {quickSizeChips.map((chip) => {
                                const isSelected = (filters.size || '') === chip.value;
                                return (
                                    <button
                                        key={chip.value}
                                        type="button"
                                        onClick={() => onFiltersChange({ ...filters, size: chip.value })}
                                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                                            isSelected
                                                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                                : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400 hover:text-blue-600'
                                        }`}
                                    >
                                        {chip.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* NGÀNH NGHỀ & LĨNH VỰC HOẠT ĐỘNG */}
                    <div className="w-full">
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">
                                {t('companies.filter.industry') || 'Lĩnh vực hoạt động'}
                            </label>
                            {filters.industry && (
                                <button
                                    type="button"
                                    onClick={() => onFiltersChange({ ...filters, industry: '' })}
                                    className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                                >
                                    {t('companies.filter.all_industries') || 'Tất cả ngành'}
                                </button>
                            )}
                        </div>

                        {/* Top Popular Industry Chips */}
                        <div className="flex flex-wrap gap-1.5 mb-2.5">
                            {quickPopularIndustries.map((ind) => {
                                const isSelected = filters.industry === ind.value;
                                return (
                                    <button
                                        key={ind.value}
                                        type="button"
                                        onClick={() => onFiltersChange({ ...filters, industry: isSelected ? '' : ind.value })}
                                        className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-all border ${
                                            isSelected
                                                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                                : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-blue-300'
                                        }`}
                                    >
                                        {ind.label}
                                    </button>
                                );
                            })}
                        </div>

                        <IndustryPicker label={t('companies.filter.industry')} value={filters.industry ? filters.industry.split(',') : []} onChange={([industry]) => onFiltersChange({ ...filters, industry: industry || '' })} />
                    </div>

                    {/* ĐỊA ĐIỂM (CUSTOM POPOVER MULTI-SELECT) */}
                    <div className="w-full">
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                            {t('companies.filter.location') || 'Trụ sở & Khu vực'}
                        </label>
                        <LocationPicker label={t('companies.filter.location')} value={filters} onChange={areas => onFiltersChange({ ...filters, ...areas })} />
                    </div>
                </div>
            )}
        </div>
    );
}
