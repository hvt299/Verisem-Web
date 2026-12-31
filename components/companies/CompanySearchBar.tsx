'use client';

import FilterPanel, { type FilterField } from '@/components/filters/FilterPanel';
import type { FilterChip } from '@/components/filters/ResultsBar';
import IndustryPicker from '@/components/pickers/IndustryPicker';
import LocationPicker from '@/components/pickers/LocationPicker';
import OptionPicker from '@/components/pickers/OptionPicker';
import { COMPANY_SIZES } from '@/constants/company.constants';
import { INDUSTRIES } from '@/constants/job.constants';
import { useAreas } from '@/hooks/useAreas';
import { useTranslation } from '@/store/useLanguageStore';

export interface CompanyFilters {
    /** Industry and size may hold several values, as the links of the header do ("1-50,51-200"). */
    industry: string;
    size: string;
    provinceCodes: string[];
    districtCodes: string[];
    wardCodes: string[];
    foreignLocation: string;
}

const listOf = (value: string) => value.split(',').map(v => v.trim()).filter(Boolean);

/** Every filter that is on, each with the way to take it off. */
export function useCompanyFilterChips(filters: CompanyFilters, onChange: (filters: CompanyFilters) => void): FilterChip[] {
    const areas = useAreas(filters);
    const each = (key: 'industry' | 'size', names: { value: string; label: string }[]): FilterChip[] =>
        listOf(filters[key]).map(value => ({
            key: `${key}-${value}`, label: names.find(o => o.value === value)?.label || value,
            remove: () => onChange({ ...filters, [key]: listOf(filters[key]).filter(v => v !== value).join(',') }),
        }));
    return [
        ...areas.map(area => ({ key: `area-${area.key}`, label: area.label, remove: () => onChange({ ...filters, ...area.without(filters) }) })),
        ...each('industry', INDUSTRIES),
        ...each('size', COMPANY_SIZES),
    ];
}

interface CompanySearchBarProps {
    searchQuery: string;
    onSearchChange: (query: string) => void;
    filters: CompanyFilters;
    onFiltersChange: (filters: CompanyFilters) => void;
    onClearFilters: () => void;
    activeFiltersCount: number;
    total: number;
}

export default function CompanySearchBar({ searchQuery, onSearchChange, filters, onFiltersChange, onClearFilters, activeFiltersCount, total }: CompanySearchBarProps) {
    const { t } = useTranslation();
    const fields: FilterField[] = [
        {
            key: 'location', label: t('companies.filter.location'),
            active: filters.provinceCodes.length + filters.districtCodes.length + filters.wardCodes.length > 0 || !!filters.foreignLocation,
            control: <LocationPicker label={t('companies.filter.location')} value={filters} onChange={areas => onFiltersChange({ ...filters, ...areas })} />,
        },
        {
            key: 'industry', label: t('companies.filter.industry'), active: !!filters.industry,
            control: <IndustryPicker label={t('companies.filter.industry')} value={listOf(filters.industry)} onChange={([industry]) => onFiltersChange({ ...filters, industry: industry || '' })} />,
        },
        {
            key: 'size', label: t('companies.filter.size'), active: !!filters.size,
            control: <OptionPicker label={t('companies.filter.size')} placeholder={t('companies.chips.size_all')} groups={[{ options: COMPANY_SIZES }]} value={listOf(filters.size)} onChange={([size]) => onFiltersChange({ ...filters, size: size || '' })} />,
        },
    ];
    return (
        <FilterPanel
            search={searchQuery} onSearch={onSearchChange} searchPlaceholder={t('companies.search_placeholder')}
            fields={fields} more={[]} count={activeFiltersCount} onClear={onClearFilters} total={total}
        />
    );
}
