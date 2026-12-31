'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { Check, Search } from 'lucide-react';
import Popover from '@/components/ui/Popover';
import PickerButton from './PickerButton';
import { useIsPhone } from '@/hooks/useIsPhone';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';

export interface RemoteOption { value: string; label: string; hint?: string }
export interface RemotePage { options: RemoteOption[]; hasMore: boolean }

interface RemotePickerProps {
    id?: string;
    label: string;
    placeholder: string;
    searchPlaceholder: string;
    /** The whole option, so its name shows even when it is not on a loaded page. */
    value: RemoteOption | null;
    onChange: (value: RemoteOption | null) => void;
    /** The first line of the list takes the choice off. */
    clearable?: boolean;
    /** Name of the list in the query cache. */
    cacheKey: string;
    /** One page of the list, searched on the server. Pages start at 1. */
    load: (query: string, page: number) => Promise<RemotePage>;
    disabled?: boolean;
    className?: string;
}

/** Choose one item of a list that keeps growing: typing searches on the server, scrolling loads the next page. */
export default function RemotePicker(props: RemotePickerProps) {
    const { id, label, placeholder, value, disabled, className } = props;
    return (
        <Popover
            label={label} align="start" matchWidth className="w-96 max-w-[calc(100vw-1rem)]"
            trigger={(trigger, open) => (
                <PickerButton trigger={trigger} open={open} id={id} label={label} text={value?.label || placeholder} isEmpty={!value} disabled={disabled} className={className} />
            )}
        >
            {close => <RemoteList {...props} close={close} />}
        </Popover>
    );
}

function RemoteList({ label, placeholder, searchPlaceholder, value, onChange, clearable, cacheKey, load, close }: RemotePickerProps & { close: () => void }) {
    const { t } = useTranslation();
    const isPhone = useIsPhone();
    const listId = useId();
    const listRef = useRef<HTMLDivElement>(null);
    const endRef = useRef<HTMLDivElement>(null);
    const [text, setText] = useState('');
    const [query, setQuery] = useState('');
    const [active, setActive] = useState(0);

    useEffect(() => {
        const id = setTimeout(() => { setQuery(text.trim()); setActive(0); }, 300);
        return () => clearTimeout(id);
    }, [text]);

    const { data, isPending, isError, isFetching, isFetchingNextPage, hasNextPage, fetchNextPage, refetch } = useInfiniteQuery({
        queryKey: ['picker', cacheKey, query],
        queryFn: ({ pageParam }) => load(query, pageParam),
        initialPageParam: 1,
        getNextPageParam: (last, pages) => last.hasMore ? pages.length + 1 : undefined,
        placeholderData: keepPreviousData,
        staleTime: 60_000,
    });
    // A row that moved between two pages while they were loading is shown once.
    const found = [...new Map((data?.pages || []).flatMap(p => p.options).map(o => [o.value, o])).values()];
    const options: RemoteOption[] = clearable && !query && !isPending ? [{ value: '', label: placeholder }, ...found] : found;

    useEffect(() => {
        const end = endRef.current;
        if (!end || !hasNextPage) return;
        const watcher = new IntersectionObserver(([entry]) => { if (entry.isIntersecting && !isFetching) fetchNextPage(); }, { rootMargin: '120px' });
        watcher.observe(end);
        return () => watcher.disconnect();
    }, [hasNextPage, isFetching, fetchNextPage]);

    const moveTo = (index: number) => {
        setActive(index);
        listRef.current?.querySelector(`[data-index="${index}"]`)?.scrollIntoView({ block: 'nearest' });
    };
    const pick = (option?: RemoteOption) => {
        if (!option) return;
        onChange(option.value ? option : null);
        close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
        if (event.nativeEvent.isComposing || event.keyCode === 229 || !options.length) return;
        if (event.key === 'ArrowDown') moveTo(Math.min(active + 1, options.length - 1));
        else if (event.key === 'ArrowUp') moveTo(Math.max(active - 1, 0));
        else if (event.key === 'Enter') pick(options[active]);
        else return;
        event.preventDefault();
    };

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <div className="sticky top-0 z-10 flex items-center gap-2.5 border-b border-border bg-surface px-3.5">
                <Search className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
                <input
                    type="text" role="combobox" aria-expanded="true" aria-controls={listId} aria-activedescendant={options.length ? `${listId}-${active}` : undefined}
                    aria-label={searchPlaceholder} placeholder={searchPlaceholder} data-autofocus={isPhone ? undefined : true} maxLength={100}
                    value={text} onChange={e => setText(e.target.value)} onKeyDown={onKeyDown} autoComplete="off"
                    className="w-full bg-transparent py-3 text-base text-text outline-none placeholder:text-text-subtle focus-visible:outline-none sm:text-sm"
                />
            </div>
            <div ref={listRef} id={listId} role="listbox" aria-label={label} aria-busy={isFetching} className="p-1.5 sm:max-h-80 sm:overflow-y-auto">
                {options.map((option, index) => {
                    const chosen = option.value === (value?.value || '');
                    return (
                        <div
                            key={option.value || 'none'} id={`${listId}-${index}`} data-index={index} role="option" aria-selected={chosen}
                            onClick={() => pick(option)} onMouseMove={() => setActive(index)}
                            className={cn('flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm sm:py-2', index === active && 'bg-surface-hover')}
                        >
                            <span className="min-w-0 flex-1">
                                <span className={cn('wrap-break-word block', option.value ? 'text-text' : 'text-text-muted', chosen && 'font-semibold')}>{option.label}</span>
                                {option.hint && <span className="mt-0.5 block truncate text-xs text-text-muted">{option.hint}</span>}
                            </span>
                            {chosen && <Check className="h-4 w-4 shrink-0 text-primary-600 dark:text-primary-400" aria-hidden="true" />}
                        </div>
                    );
                })}
                <div ref={endRef} />
                {(isPending || isFetchingNextPage || isError || !found.length) && (
                    <p role="status" className="px-3 py-4 text-center text-sm text-text-muted">
                        {isError && !isFetching
                            ? <>{t('pickers.error')} <button type="button" onClick={() => refetch()} className="font-semibold text-primary-700 hover:underline dark:text-primary-300">{t('pickers.retry')}</button></>
                            : isFetching ? t('pickers.loading') : t('pickers.empty')}
                    </p>
                )}
            </div>
        </div>
    );
}
