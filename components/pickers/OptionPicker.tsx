'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check, Search } from 'lucide-react';
import Popover from '@/components/ui/Popover';
import PickerButton from './PickerButton';
import { btnPrimary } from '@/components/ui/Dialog';
import { useIsPhone } from '@/hooks/useIsPhone';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';
import { matches } from '@/utils/fold';

export interface PickerOption { value: string; label: string }
export interface PickerGroup { label?: string; options: PickerOption[] }

export interface OptionPickerProps {
    id?: string;
    label: string;
    groups: PickerGroup[];
    value: string[];
    onChange: (value: string[]) => void;
    /** Several values. The list stays open until the user leaves it. */
    multiple?: boolean;
    max?: number;
    /** Text of the empty state, and the first line of the list that clears the choice (one value only). */
    placeholder: string;
    clearable?: boolean;
    /** Name of a saved value that is not in the list (yet). */
    savedText?: string;
    searchPlaceholder?: string;
    isLoading?: boolean;
    disabled?: boolean;
    bare?: boolean;
    className?: string;
}

const SEARCH_FROM = 8;

/** Choose from a list, typing with or without accents. One value closes the list, several keep it open. */
export default function OptionPicker(props: OptionPickerProps) {
    const { id, label, groups, value, multiple, placeholder, savedText, disabled, bare, className } = props;
    const names = value.map(v => groups.flatMap(g => g.options).find(o => o.value === v)?.label || savedText).filter((n): n is string => !!n);
    return (
        <Popover
            label={label} align="start" matchWidth className="w-80 max-w-[calc(100vw-1rem)]"
            trigger={(trigger, open) => (
                <PickerButton trigger={trigger} open={open} id={id} label={label} text={names[0] || placeholder} more={names.length - 1} isEmpty={!names.length} disabled={disabled} bare={bare} className={className} />
            )}
        >
            {close => <OptionList {...props} multiple={multiple} close={close} />}
        </Popover>
    );
}

function OptionList({ label, groups, value, onChange, multiple = false, max, placeholder, clearable = true, searchPlaceholder, isLoading, close }: OptionPickerProps & { close: () => void }) {
    const { t } = useTranslation();
    const isPhone = useIsPhone();
    const listId = useId();
    const listRef = useRef<HTMLDivElement>(null);
    const [query, setQuery] = useState('');
    const all = groups.flatMap(g => g.options);
    const hasSearch = all.length >= SEARCH_FROM;
    const shown = groups.map(g => ({ ...g, options: g.options.filter(o => matches(o.label, query)) })).filter(g => g.options.length > 0);
    const clearLine = clearable && !multiple && !query;
    const flat: PickerOption[] = [...(clearLine ? [{ value: '', label: placeholder }] : []), ...shown.flatMap(g => g.options)];
    const [active, setActive] = useState(() => Math.max(0, flat.findIndex(o => o.value === (value[0] || ''))));
    const full = multiple && !!max && value.length >= max;

    useEffect(() => { listRef.current?.querySelector('[data-active=true]')?.scrollIntoView({ block: 'nearest' }); }, [active]);

    const pick = (option?: PickerOption) => {
        if (!option) return;
        if (!multiple) {
            onChange(option.value ? [option.value] : []);
            return close();
        }
        if (value.includes(option.value)) onChange(value.filter(v => v !== option.value));
        else if (!full) onChange([...value, option.value]);
    };

    const onKeyDown = (event: KeyboardEvent) => {
        if (event.nativeEvent.isComposing || event.keyCode === 229 || !flat.length) return;
        if (event.key === 'ArrowDown') setActive((active + 1) % flat.length);
        else if (event.key === 'ArrowUp') setActive((active <= 0 ? flat.length : active) - 1);
        else if (event.key === 'Enter') pick(flat[active]);
        else return;
        event.preventDefault();
    };

    const line = (option: PickerOption, index: number) => {
        const chosen = option.value ? value.includes(option.value) : value.length === 0;
        const blocked = full && !chosen;
        return (
            <div
                key={option.value || 'none'} id={`${listId}-${index}`} role="option" aria-selected={chosen} aria-disabled={blocked || undefined} data-active={index === active}
                onClick={() => pick(option)} onMouseMove={() => setActive(index)}
                className={cn('flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm sm:py-2', index === active && 'bg-surface-hover', chosen ? 'font-semibold text-text' : 'text-text', !option.value && 'text-text-muted', blocked && 'cursor-not-allowed text-text-subtle')}
            >
                {multiple && (
                    <span className={cn('flex h-4 w-4 shrink-0 items-center justify-center rounded border', chosen ? 'border-primary-600 bg-primary-600 text-white' : 'border-input-border')} aria-hidden="true">{chosen && <Check className="h-3 w-3" />}</span>
                )}
                <span className="wrap-break-word min-w-0 flex-1">{option.label}</span>
                {!multiple && chosen && <Check className="h-4 w-4 shrink-0 text-primary-600 dark:text-primary-400" aria-hidden="true" />}
            </div>
        );
    };

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            {hasSearch && (
                <div className="sticky top-0 z-10 flex items-center gap-2.5 border-b border-border bg-surface px-3.5">
                    <Search className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
                    <input
                        type="text" role="combobox" aria-expanded="true" aria-controls={listId} aria-activedescendant={flat.length ? `${listId}-${active}` : undefined}
                        aria-label={searchPlaceholder || t('pickers.search')} placeholder={searchPlaceholder || t('pickers.search')} data-autofocus={isPhone ? undefined : true}
                        value={query} onChange={e => { setQuery(e.target.value); setActive(0); }} onKeyDown={onKeyDown} autoComplete="off"
                        className="w-full bg-transparent py-3 text-base text-text outline-none placeholder:text-text-subtle focus-visible:outline-none sm:text-sm"
                    />
                </div>
            )}
            <div ref={listRef} id={listId} role="listbox" aria-label={label} aria-multiselectable={multiple || undefined} tabIndex={hasSearch ? undefined : 0} data-autofocus={hasSearch ? undefined : true} onKeyDown={hasSearch ? undefined : onKeyDown} className="p-1.5 outline-none focus-visible:outline-none sm:max-h-72 sm:overflow-y-auto">
                {clearLine && line({ value: '', label: placeholder }, 0)}
                {shown.map((group, at) => (
                    <div key={group.label || at} role="group" aria-label={group.label}>
                        {group.label && <p className="px-3 pb-1 pt-3 text-xs font-semibold text-text-muted">{group.label}</p>}
                        {group.options.map(option => line(option, flat.indexOf(option)))}
                    </div>
                ))}
                {!shown.length && <p role="status" className="px-3 py-6 text-center text-sm text-text-muted">{isLoading ? t('pickers.loading') : t('pickers.empty')}</p>}
            </div>
            {multiple && (
                <div className="sticky bottom-0 flex items-center justify-between gap-3 border-t border-border bg-surface px-3.5 py-2.5">
                    <p className="text-xs text-text-muted" aria-live="polite">{max ? t('pickers.count_max', { count: value.length, max }) : t('pickers.count', { count: value.length })}</p>
                    <button type="button" onClick={() => close()} className={btnPrimary}>{t('pickers.done')}</button>
                </div>
            )}
        </div>
    );
}
