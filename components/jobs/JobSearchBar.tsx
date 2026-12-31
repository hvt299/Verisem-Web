'use client';

import AsyncSelect from 'react-select/async';
import FilterPanel, { type FilterField } from '@/components/filters/FilterPanel';
import type { FilterChip } from '@/components/filters/ResultsBar';
import IndustryPicker from '@/components/pickers/IndustryPicker';
import LocationPicker from '@/components/pickers/LocationPicker';
import OptionPicker from '@/components/pickers/OptionPicker';
import RemotePicker from '@/components/pickers/RemotePicker';
import { GROUPED_INDUSTRIES } from '@/constants/job.constants';
import { companyService } from '@/features/company/company.service';
import { systemService } from '@/features/system/system.service';
import { useAreas } from '@/hooks/useAreas';
import { useTranslation } from '@/store/useLanguageStore';
import { DEADLINE_SOON_DAYS } from '@/utils/format';

/** react-select on the colours of the design system, so it follows the light and the dark theme by itself. */
const skillSelectStyles = {
    control: (base: any, state: any) => ({
        ...base, minHeight: 44, borderRadius: 10, boxShadow: 'none', backgroundColor: 'var(--color-input-bg)', fontSize: 14,
        borderColor: state.isFocused ? 'var(--color-input-focus)' : 'var(--color-input-border)', '&:hover': { borderColor: 'var(--color-border-hover)' },
    }),
    menuPortal: (base: any) => ({ ...base, zIndex: 300 }),
    menu: (base: any) => ({ ...base, backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 12, overflow: 'hidden', boxShadow: 'var(--shadow-dropdown)', fontSize: 14 }),
    option: (base: any, state: any) => ({ ...base, cursor: 'pointer', color: 'var(--color-text)', backgroundColor: state.isFocused ? 'var(--color-surface-hover)' : 'transparent' }),
    input: (base: any) => ({ ...base, color: 'var(--color-text)' }),
    placeholder: (base: any) => ({ ...base, color: 'var(--color-text-muted)' }),
    noOptionsMessage: (base: any) => ({ ...base, color: 'var(--color-text-muted)' }),
    loadingMessage: (base: any) => ({ ...base, color: 'var(--color-text-muted)' }),
    indicatorSeparator: () => ({ display: 'none' }),
    dropdownIndicator: () => ({ display: 'none' }),
    multiValue: (base: any) => ({ ...base, backgroundColor: 'var(--color-surface-sunken)', borderRadius: 6 }),
    multiValueLabel: (base: any) => ({ ...base, color: 'var(--color-text)', fontSize: 13 }),
    multiValueRemove: (base: any) => ({ ...base, color: 'var(--color-text-muted)', '&:hover': { backgroundColor: 'transparent', color: 'var(--color-text)' } }),
};

const listOf = (value?: string) => (value || '').split(',').map(v => v.trim()).filter(Boolean);
const MILLION = 1_000_000;

/** The fixed choices of the job filters, in the current language. */
function useJobChoices() {
    const { t } = useTranslation();
    const level = (value: string) => ({ value, label: value });
    return {
        salaryRange: [
            { value: '0-10000000', label: t('jobs.chips.salary_under_10m') },
            { value: '10000000-20000000', label: t('jobs.chips.salary_10_20m') },
            { value: '20000000-30000000', label: t('jobs.chips.salary_20_30m') },
            { value: '30000000-', label: t('jobs.chips.salary_over_30m') },
            { value: 'negotiable', label: t('jobs.chips.salary_negotiable') },
        ],
        workMode: [
            { value: 'Office', label: t('jobs.chips.work_mode_office') },
            { value: 'Hybrid', label: t('jobs.chips.work_mode_hybrid') },
            { value: 'Remote', label: t('jobs.chips.work_mode_remote') },
        ],
        jobLevel: ['Intern', 'Fresher', 'Junior', 'Middle', 'Senior', 'Lead', 'Manager'].map(level),
        experienceRange: [
            { value: 'none', label: t('jobs.chips.exp_none') },
            { value: '1-2', label: t('jobs.chips.exp_1_2') },
            { value: '3-5', label: t('jobs.chips.exp_3_5') },
            { value: '5-', label: t('jobs.chips.exp_over_5') },
        ],
        jobType: [
            { value: 'hot', label: t('jobs.filters.job_type_hot') },
            { value: 'normal', label: t('jobs.filters.job_type_normal') },
        ],
    };
}

/** Links of the header carry ranges that are not in the list ("50000000-"): they are named here. */
function useSalaryName() {
    const { t } = useTranslation();
    const { salaryRange } = useJobChoices();
    return (value: string) => {
        const known = salaryRange.find(o => o.value === value)?.label;
        if (known) return known;
        const [min, max] = value.split('-').map(v => Number(v) / MILLION);
        return max ? t('jobs.salary.range', { min, max }) : t('jobs.salary.from', { min });
    };
}

const typeOf = (filters: any) => filters.isHot || filters.jobType === 'hot' ? 'hot' : filters.jobType === 'normal' ? 'normal' : '';

/** Every filter that is on, each with the way to take it off. The keyword has its own button in the search box. */
export function useJobFilterChips(filters: any, onChange: (filters: any) => void): FilterChip[] {
    const { t } = useTranslation();
    const choices = useJobChoices();
    const salaryName = useSalaryName();
    const areas = useAreas(filters);
    const nameIn = (options: { value: string; label: string }[], value: string) => options.find(o => o.value === value)?.label || value;
    /** One chip per value of a filter that may hold several. */
    const each = (key: string, name: (value: string) => string): FilterChip[] =>
        listOf(filters[key]).map(value => ({ key: `${key}-${value}`, label: name(value), remove: () => onChange({ ...filters, [key]: listOf(filters[key]).filter(v => v !== value).join(',') }) }));
    const type = typeOf(filters);
    const industries = GROUPED_INDUSTRIES.flatMap(g => g.options);

    return [
        ...areas.map(area => ({ key: `area-${area.key}`, label: area.label, remove: () => onChange({ ...filters, ...area.without(filters) }) })),
        ...each('industry', value => nameIn(industries, value)),
        ...(filters.salaryRange ? [{ key: 'salary', label: salaryName(filters.salaryRange), remove: () => onChange({ ...filters, salaryRange: '' }) }] : []),
        ...each('workMode', value => nameIn(choices.workMode, value)),
        ...each('jobLevel', value => value),
        ...each('employmentType', value => t(`jobs.employment_types.${value}`, undefined, value)),
        ...(filters.experienceRange ? [{ key: 'experience', label: t('jobs.chips.exp_chip', { range: nameIn(choices.experienceRange, filters.experienceRange) }), remove: () => onChange({ ...filters, experienceRange: '' }) }] : []),
        ...(filters.deadlineSoon ? [{ key: 'deadline', label: t('jobs.filters.deadline_soon'), remove: () => onChange({ ...filters, deadlineSoon: false }) }] : []),
        ...(type ? [{ key: 'type', label: nameIn(choices.jobType, type), remove: () => onChange({ ...filters, jobType: 'all', isHot: false }) }] : []),
        ...(filters.company ? [{ key: 'company', label: filters.company, remove: () => onChange({ ...filters, company: '' }) }] : []),
        ...(filters.skills || []).map((skill: string) => ({ key: `skill-${skill}`, label: skill, remove: () => onChange({ ...filters, skills: filters.skills.filter((s: string) => s !== skill) }) })),
    ];
}

interface JobSearchBarProps {
    searchQuery: string;
    onSearchChange: (query: string) => void;
    filters: any;
    onFiltersChange: (filters: any) => void;
    onClearFilters: () => void;
    activeFiltersCount: number;
    total: number;
}

export default function JobSearchBar({ searchQuery, onSearchChange, filters, onFiltersChange, onClearFilters, activeFiltersCount, total }: JobSearchBarProps) {
    const { t } = useTranslation();
    const choices = useJobChoices();
    const salaryName = useSalaryName();
    const type = typeOf(filters);

    const loadSkillOptions = async (inputValue: string) => {
        if (!inputValue) return [];
        try {
            const skills = await systemService.searchSkills(inputValue, filters.industry);
            return skills.map((s: any) => ({ value: s.canonical_name, label: `${s.canonical_name} ${s.industry ? `(${s.industry})` : ''}` }));
        } catch {
            return [];
        }
    };

    /** A field with a fixed list of choices. */
    const choice = (key: keyof ReturnType<typeof useJobChoices>, label: string, value: string[], change = (next: string) => ({ [key]: next }) as object, savedText?: string): FilterField => ({
        key, label, active: value.length > 0,
        control: <OptionPicker label={label} placeholder={t('jobs.filters.all')} groups={[{ options: choices[key] }]} value={value} savedText={savedText} onChange={([next]) => onFiltersChange({ ...filters, ...change(next || '') })} />,
    });

    const fields: FilterField[] = [
        {
            key: 'location', label: t('pickers.location.label'),
            active: filters.provinceCodes.length + filters.districtCodes.length + filters.wardCodes.length > 0 || !!filters.foreignLocation,
            control: <LocationPicker value={filters} onChange={areas => onFiltersChange({ ...filters, ...areas })} />,
        },
        {
            key: 'industry', label: t('pickers.industry.label'), active: !!filters.industry,
            control: <IndustryPicker value={listOf(filters.industry)} onChange={([industry]) => onFiltersChange({ ...filters, industry: industry || '', skills: [] })} />,
        },
        choice('salaryRange', t('jobs.filters.salary'), filters.salaryRange ? [filters.salaryRange] : [], undefined, filters.salaryRange && salaryName(filters.salaryRange)),
        choice('workMode', t('jobs.filters.work_mode'), listOf(filters.workMode)),
        {
            key: 'deadline', label: t('jobs.filters.deadline'), active: !!filters.deadlineSoon,
            control: (
                <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-input-border bg-input-bg px-3.5 text-sm text-text transition-colors hover:border-border-hover">
                    <input type="checkbox" checked={!!filters.deadlineSoon} onChange={e => onFiltersChange({ ...filters, deadlineSoon: e.target.checked })} className="h-4 w-4 shrink-0 accent-primary-600" />
                    {t('jobs.filters.deadline_soon_days', { days: DEADLINE_SOON_DAYS })}
                </label>
            ),
        },
    ];
    const more: FilterField[] = [
        choice('jobLevel', t('jobs.filters.level'), listOf(filters.jobLevel)),
        choice('experienceRange', t('jobs.filters.experience'), filters.experienceRange ? [filters.experienceRange] : []),
        {
            key: 'company', label: t('pickers.company.label'), active: !!filters.company,
            control: (
                <RemotePicker
                    label={t('pickers.company.label')} placeholder={t('pickers.company.all')} searchPlaceholder={t('pickers.company.search')} clearable
                    cacheKey="companies" value={filters.company ? { value: filters.company, label: filters.company } : null} onChange={company => onFiltersChange({ ...filters, company: company?.value || '' })}
                    load={async (query, page) => {
                        const { items, total_pages } = await companyService.searchPublicCompanies(query, page);
                        return { options: items.map(c => ({ value: c.name, label: c.name })), hasMore: page < total_pages };
                    }}
                />
            ),
        },
        {
            key: 'skills', label: t('jobs.skills_input.label'), active: (filters.skills || []).length > 0,
            control: (
                <AsyncSelect
                    isMulti cacheOptions defaultOptions={false} loadOptions={loadSkillOptions} styles={skillSelectStyles}
                    menuPortalTarget={typeof document === 'undefined' ? undefined : document.body}
                    instanceId="job-skills" aria-label={t('jobs.skills_input.label')} placeholder={t('jobs.skills_input.placeholder')}
                    noOptionsMessage={({ inputValue }) => inputValue ? t('jobs.skills_input.not_found') : t('jobs.skills_input.type_keyword')}
                    value={(filters.skills || []).map((s: string) => ({ value: s, label: s }))}
                    onChange={(items: any) => onFiltersChange({ ...filters, skills: (items || []).map((item: any) => item.value) })}
                />
            ),
        },
        choice('jobType', t('jobs.filters.job_type'), type ? [type] : [], next => ({ jobType: next || 'all', isHot: next === 'hot' })),
    ];

    return (
        <FilterPanel
            search={searchQuery} onSearch={onSearchChange} searchPlaceholder={t('jobs.search_placeholder')}
            fields={fields} more={more} count={activeFiltersCount} onClear={onClearFilters} total={total}
        />
    );
}
