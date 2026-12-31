'use client';

import { useId } from 'react';
import { LayoutGrid, List, X } from 'lucide-react';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';

/** One filter that is on, as shown above the results. */
export interface FilterChip { key: string; label: string; remove: () => void }

interface ResultsBarProps<S extends string> {
    /** "24 việc làm" */
    summary: string;
    chips: FilterChip[];
    sort: S;
    sortOptions: { value: S; label: string }[];
    onSort: (value: S) => void;
    view: 'grid' | 'list';
    onView: (view: 'grid' | 'list') => void;
}

/** Above the results of a public list: how many, in what order, and the filters that are on. */
export default function ResultsBar<S extends string>({ summary, chips, sort, sortOptions, onSort, view, onView }: ResultsBarProps<S>) {
    const { t } = useTranslation();
    const sortId = useId();
    const views = [
        { value: 'grid' as const, icon: LayoutGrid, label: t('common.filters.view_grid') },
        { value: 'list' as const, icon: List, label: t('common.filters.view_list') },
    ];
    return (
        <div className="border-b border-border pb-4">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                <p className="text-base font-semibold tabular-nums text-text" role="status">{summary}</p>
                <div className="flex items-center gap-3">
                    <label htmlFor={sortId} className="hidden text-sm text-text-muted sm:block">{t('common.filters.sort')}</label>
                    <select id={sortId} aria-label={t('common.filters.sort')} value={sort} onChange={e => onSort(e.target.value as S)} className="h-10 cursor-pointer rounded-lg border border-input-border bg-input-bg px-3 text-sm font-medium text-text hover:border-border-hover">
                        {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                    <div className="flex rounded-lg border border-border p-0.5" role="group" aria-label={t('common.filters.view')}>
                        {views.map(v => (
                            <button key={v.value} type="button" onClick={() => onView(v.value)} aria-pressed={view === v.value} aria-label={v.label} title={v.label}
                                className={cn('flex h-9 w-9 items-center justify-center rounded-md transition-colors', view === v.value ? 'bg-primary-50 text-primary-700 dark:bg-primary-500/15 dark:text-primary-300' : 'text-text-muted hover:text-text')}>
                                <v.icon className="h-4.5 w-4.5" />
                            </button>
                        ))}
                    </div>
                </div>
            </div>
            {chips.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2" aria-label={t('common.filters.active')}>
                    {chips.map(chip => (
                        <li key={chip.key} className="flex max-w-full items-center rounded-full border border-border bg-surface text-sm text-text">
                            <span className="truncate py-1 pl-3">{chip.label}</span>
                            <button type="button" onClick={chip.remove} aria-label={t('common.filters.remove', { name: chip.label })} className="shrink-0 rounded-full p-2 text-text-muted hover:text-text"><X className="h-3.5 w-3.5" /></button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
