'use client';

import { useState } from 'react';
import { useTheme } from 'next-themes';
import { Search, SlidersHorizontal, X, Flame, ChevronDown } from 'lucide-react';
import IndustryPicker from '@/components/pickers/IndustryPicker';
import LocationPicker from '@/components/pickers/LocationPicker';
import OptionPicker from '@/components/pickers/OptionPicker';
import AsyncSelect from 'react-select/async';
import { systemService } from '@/features/system/system.service';
import { useTranslation } from '@/store/useLanguageStore';

export const customSelectStyles = (isDark: boolean) => ({
    control: (base: any, state: any) => ({
        ...base,
        minHeight: '46px',
        borderRadius: '0.85rem',
        backgroundColor: isDark ? '#161f33' : '#f6f8fb',
        borderColor: state.isFocused
            ? '#2457d6'
            : isDark
                ? '#313b50'
                : '#dee3eb',
        boxShadow: state.isFocused
            ? '0 0 0 2px rgba(37,99,235,.2)'
            : 'none',
        '&:hover': {
            borderColor: '#2457d6'
        }
    }),

    menu: (base: any) => ({
        ...base,
        backgroundColor: isDark ? '#161f33' : '#ffffff',
        borderRadius: '0.85rem',
        border: `1px solid ${isDark ? '#313b50' : '#dee3eb'}`,
        overflow: 'hidden',
        zIndex: 9999,
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
    }),

    menuList: (base: any) => ({
        ...base,
        backgroundColor: isDark ? '#161f33' : '#ffffff',
        padding: '6px',
    }),

    option: (base: any, state: any) => ({
        ...base,
        padding: '9px 12px',
        cursor: 'pointer',
        borderRadius: '0.5rem',
        margin: '2px 0',
        backgroundColor: state.isSelected
            ? '#2457d6'
            : state.isFocused
                ? isDark ? '#222c42' : '#f1f5fe'
                : 'transparent',
        color: state.isSelected
            ? 'white'
            : isDark
                ? '#dee3eb'
                : '#313b50',
        fontSize: '13px',
        fontWeight: 600,
    }),

    singleValue: (base: any) => ({
        ...base,
        color: isDark ? '#f6f8fb' : '#222c42',
        fontWeight: 600,
        fontSize: '13px'
    }),

    input: (base: any) => ({
        ...base,
        color: isDark ? '#f6f8fb' : '#222c42',
    }),

    placeholder: (base: any) => ({
        ...base,
        color: 'var(--color-text-subtle)',
        fontWeight: 500,
        fontSize: '13px'
    }),

    noOptionsMessage: (base: any) => ({
        ...base,
        color: isDark ? '#7c879d' : '#55617a',
    }),

    loadingMessage: (base: any) => ({
        ...base,
        color: isDark ? '#7c879d' : '#55617a',
    }),

    multiValue: (base: any) => ({
        ...base,
        backgroundColor: isDark ? '#1a3470' : '#f1f5fe',
        borderRadius: '6px',
        border: `1px solid ${isDark ? '#1d47b0' : '#c5d5f9'}`,
    }),

    multiValueLabel: (base: any) => ({
        ...base,
        color: isDark ? '#c5d5f9' : '#1d47b0',
        fontWeight: 600,
        fontSize: '12px'
    }),

    multiValueRemove: (base: any) => ({
        ...base,
        color: isDark ? '#9bb6f4' : '#2457d6',
        '&:hover': {
            backgroundColor: isDark ? '#1b3c8e' : '#e2eafc',
            color: '#b93a32'
        }
    }),
});

// Dynamic chips will be computed inside JobSearchBar

interface JobSearchBarProps {
    searchQuery: string;
    onSearchChange: (query: string) => void;
    filters: any;
    onFiltersChange: (filters: any) => void;
    filterOptions: any;
    onClearFilters: () => void;
    activeFiltersCount: number;
    onSavePreset?: (name: string) => void;
    onLoadPreset?: (preset: any) => void;
    savedPresets?: any[];
}

export default function JobSearchBar({
    searchQuery,
    onSearchChange,
    filters,
    onFiltersChange,
    filterOptions,
    onClearFilters,
    activeFiltersCount,
    onSavePreset,
    onLoadPreset,
    savedPresets = []
}: JobSearchBarProps) {
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const { t } = useTranslation();

    const quickSalaryChips = [
        { value: '', label: t('jobs.chips.salary_all', undefined, 'Tất cả') },
        { value: '0-10000000', label: t('jobs.chips.salary_under_10m', undefined, '< 10 triệu') },
        { value: '10000000-20000000', label: t('jobs.chips.salary_10_20m', undefined, '10 - 20 triệu') },
        { value: '20000000-30000000', label: t('jobs.chips.salary_20_30m', undefined, '20 - 30 triệu') },
        { value: '30000000-50000000', label: t('jobs.chips.salary_over_30m', undefined, '> 30 triệu') },
        { value: 'negotiable', label: t('jobs.chips.salary_negotiable', undefined, 'Thỏa thuận') },
    ];

    const quickWorkModes = [
        { value: '', label: t('jobs.chips.work_mode_all', undefined, 'Tất cả') },
        { value: 'Office', label: t('jobs.chips.work_mode_office', undefined, 'Văn phòng') },
        { value: 'Hybrid', label: t('jobs.chips.work_mode_hybrid', undefined, 'Hybrid') },
        { value: 'Remote', label: t('jobs.chips.work_mode_remote', undefined, 'Từ xa') },
    ];

    const quickJobLevels = [
        { value: '', label: t('jobs.chips.level_all', undefined, 'Tất cả') },
        { value: 'Intern', label: 'Intern' },
        { value: 'Fresher', label: 'Fresher' },
        { value: 'Junior', label: 'Junior' },
        { value: 'Middle', label: 'Middle' },
        { value: 'Senior', label: 'Senior' },
        { value: 'Lead', label: 'Lead' },
        { value: 'Manager', label: 'Manager' },
    ];

    const quickExperiences = [
        { value: '', label: t('jobs.chips.exp_all', undefined, 'Tất cả') },
        { value: 'none', label: t('jobs.chips.exp_none', undefined, 'Không Y/C') },
        { value: '1-2', label: t('jobs.chips.exp_1_2', undefined, '1 - 2 năm') },
        { value: '3-5', label: t('jobs.chips.exp_3_5', undefined, '3 - 5 năm') },
        { value: '5-7', label: t('jobs.chips.exp_over_5', undefined, '> 5 năm') },
    ];

    const [showFilters, setShowFilters] = useState(false);
    const [showPresets, setShowPresets] = useState(false);
    const [presetName, setPresetName] = useState('');

    const loadSkillOptions = async (inputValue: string) => {
        if (!inputValue) return [];
        try {
            const skills = await systemService.searchSkills(inputValue, filters.industry);
            return skills.map((s: any) => ({
                value: s.canonical_name,
                label: `${s.canonical_name} ${s.industry ? `(${s.industry})` : ''}`
            }));
        } catch (error) {
            return [];
        }
    };

    return (
        <div className="bg-white dark:bg-slate-900/60 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm transition-all hover:shadow-md">
            {/* 1. Thanh Tìm kiếm Chính */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 w-4.5 h-4.5" />
                <input
                    type="text"
                    placeholder={t('jobs.search_placeholder') || "Tìm theo chức danh, kỹ năng, công ty..."}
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

            {/* 2. Thanh Tác vụ Nhanh: Segmented selector 3 trạng thái + Nút Bộ lọc chuyên sâu */}
            <div className="mt-3.5 grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
                <button
                    type="button"
                    onClick={() => onFiltersChange({ ...filters, jobType: 'all', isHot: false })}
                    className={`py-2 text-center text-xs font-semibold rounded-lg transition-all ${
                        (!filters.jobType || filters.jobType === 'all') && !filters.isHot
                            ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                >
                    {t('jobs.filters.job_type_all') || 'Tất cả việc'}
                </button>
                <button
                    type="button"
                    onClick={() => onFiltersChange({ ...filters, jobType: 'hot', isHot: true })}
                    className={`inline-flex items-center justify-center gap-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                        filters.jobType === 'hot' || filters.isHot === true
                            ? 'text-white shadow-xs font-bold bg-amber-600'
                            : 'text-orange-600 dark:text-orange-400 hover:text-orange-700'
                    }`}
                >
                    <Flame className="w-3.5 h-3.5 fill-current" />
                    <span>{t('jobs.filters.job_type_hot') || 'Việc HOT'}</span>
                </button>
                <button
                    type="button"
                    onClick={() => onFiltersChange({ ...filters, jobType: 'normal', isHot: false })}
                    className={`py-2 text-center text-xs font-semibold rounded-lg transition-all ${
                        filters.jobType === 'normal'
                            ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-xs font-bold'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                >
                    {t('jobs.filters.job_type_normal') || 'Việc thường'}
                </button>
            </div>

            {/* Toggle Mở/Đóng Bộ Lọc Chuyên Sâu */}
            <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className={`mt-2.5 w-full inline-flex items-center justify-between h-10 px-3.5 rounded-xl text-xs font-semibold transition-colors border select-none ${
                    showFilters
                        ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800/60'
                        : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
            >
                <span className="flex items-center gap-1.5 truncate">
                    <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{t('jobs.filters.filter_button') || 'Bộ lọc chi tiết'}</span>
                </span>
                <div className="flex items-center gap-1 shrink-0">
                    {activeFiltersCount > 0 && (
                        <span className="bg-blue-600 text-white text-[11px] px-1.5 py-0.5 rounded-full font-bold leading-none">
                            {activeFiltersCount}
                        </span>
                    )}
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showFilters ? 'rotate-180' : ''}`} />
                </div>
            </button>

            {/* Sub-bar: Nút Xóa bộ lọc (loại bỏ hoàn toàn text thừa) */}
            {activeFiltersCount > 0 && (
                <div className="mt-2.5 flex items-center justify-end px-1 text-xs">
                    <button
                        type="button"
                        onClick={onClearFilters}
                        className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 transition-colors"
                    >
                        <X className="w-3.5 h-3.5" />
                        <span>{t('jobs.filters.clear_all') || 'Xóa bộ lọc'} ({activeFiltersCount})</span>
                    </button>
                </div>
            )}

            {/* 3. Danh sách Bộ Lọc Chi Tiết (Hiển thị đa dạng input: Chips/Pills, Select, Range) */}
            {showFilters && (
                <div className="flex flex-col gap-5 mt-5 pt-5 border-t border-slate-100 dark:border-slate-800 animate-in fade-in slide-in-from-top-3">

                    {/* MỨC LƯƠNG - DẠNG CHIPS CHỌN NHANH */}
                    <div className="w-full">
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                            {t('jobs.filters.salary') || 'Mức lương'}
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                            {quickSalaryChips.map((chip) => {
                                const isSelected = (filters.salaryRange || '') === chip.value;
                                return (
                                    <button
                                        key={chip.value}
                                        type="button"
                                        onClick={() => onFiltersChange({ ...filters, salaryRange: chip.value })}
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

                    {/* HÌNH THỨC LÀM VIỆC - DẠNG SEGMENTED PILLS */}
                    <div className="w-full">
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                            {t('jobs.filters.work_mode') || 'Hình thức làm việc'}
                        </label>
                        <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
                            {quickWorkModes.map((mode) => {
                                const isSelected = (filters.workMode || '') === mode.value;
                                return (
                                    <button
                                        key={mode.value}
                                        type="button"
                                        onClick={() => onFiltersChange({ ...filters, workMode: mode.value })}
                                        className={`py-1.5 text-center text-xs font-semibold rounded-lg transition-all ${
                                            isSelected
                                                ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-xs'
                                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                        }`}
                                    >
                                        {mode.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* CẤP BẬC CÔNG VIỆC - DẠNG CHIPS */}
                    <div className="w-full">
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                            {t('jobs.filters.level') || 'Cấp bậc'}
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                            {quickJobLevels.map((lvl) => {
                                const isSelected = (filters.jobLevel || '') === lvl.value;
                                return (
                                    <button
                                        key={lvl.value}
                                        type="button"
                                        onClick={() => onFiltersChange({ ...filters, jobLevel: lvl.value })}
                                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                                            isSelected
                                                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                                : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400 hover:text-blue-600'
                                        }`}
                                    >
                                        {lvl.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* KINH NGHIỆM - DẠNG CHIPS */}
                    <div className="w-full">
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                            {t('jobs.filters.experience') || 'Kinh nghiệm'}
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                            {quickExperiences.map((exp) => {
                                const isSelected = (filters.experienceRange || '') === exp.value;
                                return (
                                    <button
                                        key={exp.value}
                                        type="button"
                                        onClick={() => onFiltersChange({ ...filters, experienceRange: exp.value })}
                                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                                            isSelected
                                                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                                : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400 hover:text-blue-600'
                                        }`}
                                    >
                                        {exp.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* NGÀNH NGHỀ (SEARCHABLE SELECT CHUYÊN NGÀNH) */}
                    <div className="w-full">
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                            {t('jobs.filters.industry') || 'Ngành nghề'}
                        </label>
                        <IndustryPicker value={filters.industry ? filters.industry.split(',') : []} onChange={([industry]) => onFiltersChange({ ...filters, industry: industry || '', skills: [] })} />
                    </div>

                    {/* CÔNG TY */}
                    <div className="w-full">
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                            {t('pickers.company.label')}
                        </label>
                        <OptionPicker
                            label={t('pickers.company.label')} placeholder={t('pickers.company.all')} searchPlaceholder={t('pickers.company.search')}
                            groups={[{ options: (filterOptions?.companies || []).map((name: string) => ({ value: name, label: name })) }]}
                            value={filters.company ? [filters.company] : []} savedText={filters.company} onChange={([company]) => onFiltersChange({ ...filters, company: company || '' })}
                        />
                    </div>

                    {/* ĐỊA ĐIỂM (CUSTOM POPOVER MULTI-SELECT) */}
                    <div className="w-full">
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                            {t('jobs.filters.location') || 'Khu vực & địa điểm'}
                        </label>
                        <LocationPicker value={filters} onChange={areas => onFiltersChange({ ...filters, ...areas })} />
                    </div>

                    {/* KỸ NĂNG CHUYÊN MÔN VỚI AUTO-COMPLETE AI */}
                    <div className="w-full pt-2">
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                            {t('jobs.skills_input.label', undefined, 'Kỹ năng chuyên môn')}
                        </label>
                        <AsyncSelect
                            isMulti
                            cacheOptions
                            defaultOptions={false}
                            loadOptions={loadSkillOptions}
                            styles={customSelectStyles(isDark)}
                            className="text-slate-900 dark:text-white text-xs"
                            placeholder={t('jobs.skills_input.placeholder', undefined, 'Gõ kỹ năng (React, Python, AWS...)')}
                            noOptionsMessage={({ inputValue }) => inputValue ? t('jobs.skills_input.not_found', undefined, 'Không tìm thấy kỹ năng') : t('jobs.skills_input.type_keyword', undefined, 'Gõ từ khóa...')}
                            value={(filters.skills || []).map((s: string) => ({ value: s, label: s }))}
                            onChange={(selectedItems: any) => {
                                const newSkills = selectedItems ? selectedItems.map((item: any) => item.value) : [];
                                onFiltersChange({ ...filters, skills: newSkills });
                            }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
