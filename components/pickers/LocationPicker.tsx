'use client';

import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Minus, Search, X } from 'lucide-react';
import Popover from '@/components/ui/Popover';
import PickerButton from './PickerButton';
import { btnPrimary, inputClass, labelClass } from '@/components/ui/Dialog';
import type { LocationUnit } from '@/features/system/system.service';
import { useAreas, useProvinces, useSubAreas } from '@/hooks/useAreas';
import { useIsPhone } from '@/hooks/useIsPhone';
import { codesOfProvince, NO_AREA, POPULAR_PROVINCES, type AreaFilter } from '@/lib/areas';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';
import { matches } from '@/utils/fold';

type View = 'new' | 'old' | 'foreign';

interface LocationPickerProps {
    id?: string;
    label?: string;
    placeholder?: string;
    /** The search page keeps its other filters in the same object; only the areas are read. */
    value: Partial<AreaFilter>;
    onChange: (value: AreaFilter) => void;
    bare?: boolean;
    className?: string;
}

/**
 * Choose the areas of a search. Provinces on the left, what is inside one on the right; on a phone one after the other.
 * Boundaries of today come first; the ones from before 1/7/2025 and places abroad are one step away.
 * Nothing changes until "Apply".
 */
export default function LocationPicker({ id, label, placeholder, value, onChange, bare, className }: LocationPickerProps) {
    const { t } = useTranslation();
    const areas: AreaFilter = { provinceCodes: value.provinceCodes || [], districtCodes: value.districtCodes || [], wardCodes: value.wardCodes || [], foreignLocation: value.foreignLocation || '' };
    const chosen = useAreas(areas);
    const name = label || t('pickers.location.label');
    return (
        <Popover
            label={name} align="start" className="w-160 max-w-[calc(100vw-1rem)]"
            trigger={(trigger, open) => (
                <PickerButton trigger={trigger} open={open} id={id} label={name} text={chosen[0]?.label || placeholder || t('pickers.location.all')} more={chosen.length - 1} isEmpty={!chosen.length} bare={bare} className={className} />
            )}
        >
            {close => <LocationPanel value={areas} onApply={next => { onChange(next); close(); }} />}
        </Popover>
    );
}

/** A tick box with a third state: part of the area is chosen. */
function Tick({ checked, partly }: { checked: boolean; partly?: boolean }) {
    return (
        <span aria-hidden="true" className={cn('flex h-4 w-4 shrink-0 items-center justify-center rounded border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-input-focus', checked || partly ? 'border-primary-600 bg-primary-600 text-white' : 'border-input-border bg-surface')}>
            {checked ? <Check className="h-3 w-3" /> : partly && <Minus className="h-3 w-3" />}
        </span>
    );
}

function LocationPanel({ value, onApply }: { value: AreaFilter; onApply: (value: AreaFilter) => void }) {
    const { t } = useTranslation();
    const isPhone = useIsPhone();
    const [draft, setDraft] = useState(value);
    const [view, setView] = useState<View>(value.districtCodes.length && !value.wardCodes.length ? 'old' : 'new');
    const [query, setQuery] = useState('');
    const [open, setOpen] = useState<LocationUnit | null>(null);
    const { provinces, isLoading, isError, refetch } = useProvinces();
    const chosen = useAreas(draft);

    const version = view === 'old' ? 'old' : 'new';
    const codesOf = (code: string) => version === 'new' ? codesOfProvince(code) : [code];
    const subKey = version === 'new' ? 'wardCodes' : 'districtCodes';
    const nameOf = (code: string, v: 'old' | 'new') => provinces.find(p => p.version === v && p.code === code)?.name || '';
    /** Old names of a merged province, so "Bình Dương" still finds where it is today. */
    const mergedNames = (unit: LocationUnit) => version === 'new'
        ? codesOfProvince(unit.code).map(c => nameOf(c, 'old')).filter(n => n && n !== unit.name)
        : [];

    const list = provinces.filter(p => p.version === version && (matches(p.name, query) || mergedNames(p).some(n => matches(n, query))));
    const isWhole = (code: string) => codesOf(code).every(c => draft.provinceCodes.includes(c));
    /** Keys of the chosen wards or districts inside a province. */
    const insideOf = (code: string) => chosen.filter(a => a.parent === code && a.key.startsWith(version === 'new' ? 'w' : 'd')).map(a => a.key.slice(1));

    const toggleProvince = (code: string) => {
        const codes = codesOf(code);
        const inside = insideOf(code);
        const rest = draft.provinceCodes.filter(c => !codes.includes(c));
        setDraft({ ...draft, provinceCodes: isWhole(code) ? rest : [...rest, ...codes], [subKey]: draft[subKey].filter(c => !inside.includes(c)) });
    };
    const toggleSub = (parent: string, code: string) => {
        const codes = codesOf(parent);
        const has = draft[subKey].includes(code);
        setDraft({ ...draft, provinceCodes: draft.provinceCodes.filter(c => !codes.includes(c)), [subKey]: has ? draft[subKey].filter(c => c !== code) : [...draft[subKey], code] });
    };
    const show = (next: View) => { setView(next); setOpen(null); setQuery(''); };

    const linkClass = 'rounded text-xs font-semibold text-primary-700 underline-offset-4 hover:underline dark:text-primary-300';
    const provinceList = (
        <div className="flex min-h-0 flex-col">
            {view === 'new' && !query && (
                <div className="px-3.5 pb-2 pt-3">
                    <p className="mb-2 text-xs font-semibold text-text-muted">{t('pickers.location.popular')}</p>
                    <div className="flex flex-wrap gap-1.5">
                        {POPULAR_PROVINCES.map(code => nameOf(code, 'new') && (
                            <button key={code} type="button" aria-pressed={isWhole(code)} onClick={() => toggleProvince(code)}
                                className={cn('rounded-full border px-3 py-1.5 text-xs font-medium transition-colors', isWhole(code) ? 'border-primary-600 bg-primary-50 text-primary-700 dark:bg-primary-500/15 dark:text-primary-300' : 'border-border text-text hover:border-border-hover')}>
                                {nameOf(code, 'new')}
                            </button>
                        ))}
                    </div>
                </div>
            )}
            <ul className="p-1.5 sm:min-h-0 sm:flex-1 sm:overflow-y-auto" aria-label={t('pickers.location.provinces')}>
                {list.map(unit => {
                    const inside = insideOf(unit.code).length;
                    const whole = isWhole(unit.code);
                    const merged = mergedNames(unit);
                    return (
                        <li key={unit.code} className={cn('flex items-stretch rounded-lg hover:bg-surface-hover', open?.code === unit.code && 'bg-surface-hover')}>
                            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 py-2.5 pl-2.5 pr-1 text-sm sm:py-2">
                                <input type="checkbox" checked={whole} onChange={() => { toggleProvince(unit.code); if (!isPhone) setOpen(unit); }} className="peer sr-only" />
                                <Tick checked={whole} partly={inside > 0} />
                                <span className="min-w-0 flex-1">
                                    <span className={cn('block', (whole || inside > 0) && 'font-semibold')}>{unit.name}</span>
                                    {inside > 0 ? <span className="block text-xs text-text-muted">{t(`pickers.location.inside_${version}`, { count: inside })}</span>
                                        : merged.length > 0 && <span className="block truncate text-xs text-text-muted">{t('pickers.location.merged', { names: merged.join(', ') })}</span>}
                                </span>
                            </label>
                            <button type="button" onClick={() => setOpen(unit)} aria-label={t(`pickers.location.open_${version}`, { name: unit.name })} className="flex w-11 shrink-0 items-center justify-center rounded-lg text-text-muted hover:text-text sm:w-9">
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </li>
                    );
                })}
                {!list.length && (
                    <li role="status" className="px-3 py-6 text-center text-sm text-text-muted">
                        {isLoading ? t('pickers.loading') : isError ? <>{t('pickers.error')} <button type="button" onClick={() => refetch()} className={linkClass}>{t('pickers.retry')}</button></> : t('pickers.empty')}
                    </li>
                )}
            </ul>
        </div>
    );

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            {view === 'foreign' ? (
                <div className="p-4 sm:min-h-60">
                    <button type="button" onClick={() => show('new')} className={cn(linkClass, 'mb-4 inline-flex items-center gap-1')}><ChevronLeft className="h-4 w-4" />{t('pickers.location.back_vietnam')}</button>
                    <label htmlFor="location-foreign" className={labelClass}>{t('pickers.location.foreign_label')}</label>
                    <input id="location-foreign" autoFocus type="text" maxLength={100} value={draft.foreignLocation} placeholder={t('pickers.location.foreign_placeholder')} className={inputClass}
                        onChange={e => setDraft({ ...draft, foreignLocation: e.target.value })}
                        onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); onApply({ ...draft, foreignLocation: draft.foreignLocation.trim() }); } }} />
                    <p className="mt-2 text-xs text-text-muted">{t('pickers.location.foreign_hint')}</p>
                </div>
            ) : isPhone && open ? (
                <SubAreas key={open.code + version} province={open} version={version} whole={isWhole(open.code)} picked={draft[subKey]} onWhole={() => toggleProvince(open.code)} onToggle={code => toggleSub(open.code, code)} onBack={() => setOpen(null)} />
            ) : (
                <>
                    <div className="sticky top-0 z-10 flex items-center gap-2.5 border-b border-border bg-surface px-3.5">
                        <Search className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
                        <input type="text" data-autofocus={isPhone ? undefined : true} value={query} onChange={e => setQuery(e.target.value)} autoComplete="off"
                            aria-label={t('pickers.location.search')} placeholder={t('pickers.location.search')}
                            className="w-full bg-transparent py-3 text-base text-text outline-none placeholder:text-text-subtle focus-visible:outline-none sm:text-sm" />
                    </div>
                    <div className="sm:grid sm:h-80 sm:grid-cols-2 sm:grid-rows-1 sm:divide-x sm:divide-border">
                        {provinceList}
                        {!isPhone && (open
                            ? <SubAreas key={open.code + version} province={open} version={version} whole={isWhole(open.code)} picked={draft[subKey]} onWhole={() => toggleProvince(open.code)} onToggle={code => toggleSub(open.code, code)} />
                            : <p className="flex items-center justify-center p-8 text-center text-sm text-text-muted">{t(`pickers.location.pick_province_${version}`)}</p>)}
                    </div>
                    <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-border px-3.5 py-3">
                        <button type="button" onClick={() => show(version === 'new' ? 'old' : 'new')} className={linkClass}>{t(version === 'new' ? 'pickers.location.use_old' : 'pickers.location.use_new')}</button>
                        <button type="button" onClick={() => show('foreign')} className={linkClass}>{t('pickers.location.foreign')}</button>
                    </div>
                </>
            )}

            <div className="sticky bottom-0 mt-auto border-t border-border bg-surface px-3.5 py-3">
                {chosen.length > 0 && (
                    <ul className="mb-3 flex max-h-20 flex-wrap gap-1.5 overflow-y-auto" aria-label={t('pickers.location.chosen')}>
                        {chosen.map(area => (
                            <li key={area.key} className="flex max-w-full items-center rounded-md bg-primary-50 text-xs font-medium text-primary-700 dark:bg-primary-500/15 dark:text-primary-300">
                                <span className="truncate py-1 pl-2">{area.label}</span>
                                <button type="button" onClick={() => setDraft(area.without(draft))} aria-label={t('pickers.location.remove', { name: area.label })} className="shrink-0 rounded-md p-1.5 hover:bg-primary-100 dark:hover:bg-primary-500/25"><X className="h-3 w-3" /></button>
                            </li>
                        ))}
                    </ul>
                )}
                <div className="flex items-center justify-between gap-3">
                    <button type="button" onClick={() => setDraft(NO_AREA)} disabled={!chosen.length} className="rounded-lg px-2 py-2 text-sm font-semibold text-text-muted hover:text-text disabled:opacity-50">{t('pickers.clear')}</button>
                    <button type="button" onClick={() => onApply({ ...draft, foreignLocation: draft.foreignLocation.trim() })} className={btnPrimary}>{t('pickers.apply')}</button>
                </div>
            </div>
        </div>
    );
}

/** Wards (today) or districts (before 1/7/2025) of one province. */
function SubAreas({ province, version, whole, picked, onWhole, onToggle, onBack }: {
    province: LocationUnit; version: 'old' | 'new'; whole: boolean; picked: string[];
    onWhole: () => void; onToggle: (code: string) => void;
    /** Phone only: back to the provinces. */
    onBack?: () => void;
}) {
    const { t } = useTranslation();
    const { units, isLoading, isError, refetch } = useSubAreas(province.code, version);
    const [query, setQuery] = useState('');
    const shown = units.filter(u => matches(u.name, query));
    const row = (key: string, text: string, checked: boolean, onChange: () => void, strong = false) => (
        <li key={key}>
            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-sm hover:bg-surface-hover sm:py-2">
                <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
                <Tick checked={checked} />
                <span className={cn('min-w-0 flex-1', (checked || strong) && 'font-semibold')}>{text}</span>
            </label>
        </li>
    );
    return (
        <div className="flex min-h-0 min-w-0 flex-col">
            <div className="sticky top-0 z-10 border-b border-border bg-surface sm:static sm:border-0">
                {onBack && (
                    <button type="button" autoFocus onClick={onBack} className="flex w-full items-center gap-1.5 px-3 py-3 text-sm font-semibold hover:bg-surface-hover">
                        <ChevronLeft className="h-4 w-4 text-text-muted" />{province.name}
                    </button>
                )}
                {units.length > 10 && (
                    <div className="px-3.5 pb-1.5 pt-1 sm:pt-3">
                        <input type="text" value={query} onChange={e => setQuery(e.target.value)} autoComplete="off" className={cn(inputClass, 'py-2 text-base sm:text-sm')}
                            aria-label={t(`pickers.location.search_${version}`, { name: province.name })} placeholder={t(`pickers.location.search_${version}`, { name: province.name })} />
                    </div>
                )}
            </div>
            <ul className="p-1.5 sm:min-h-0 sm:flex-1 sm:overflow-y-auto" aria-label={province.name}>
                {!query && row('whole', t('pickers.location.whole', { name: province.name }), whole, onWhole, true)}
                {shown.map(u => row(u.code, u.name, picked.includes(u.code), () => onToggle(u.code)))}
                {!shown.length && (
                    <li role="status" className="px-3 py-6 text-center text-sm text-text-muted">
                        {isLoading ? t('pickers.loading') : isError ? <>{t('pickers.error')} <button type="button" onClick={() => refetch()} className="font-semibold text-primary-700 hover:underline dark:text-primary-300">{t('pickers.retry')}</button></> : t('pickers.empty')}
                    </li>
                )}
            </ul>
        </div>
    );
}
