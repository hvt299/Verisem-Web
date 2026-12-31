'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { btnPrimary } from '@/components/ui/Dialog';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';

export interface FilterField {
    key: string;
    label: string;
    control: ReactNode;
    /** Has a value: a field under "More" is never hidden while it narrows the results. */
    active: boolean;
}

interface FilterPanelProps {
    search: string;
    onSearch: (value: string) => void;
    searchPlaceholder: string;
    /** The three or four fields most people use: always open. */
    fields: FilterField[];
    /** The others, behind "More filters". */
    more?: FilterField[];
    /** How many filters are on. */
    count: number;
    onClear: () => void;
    /** Results of the current filters, on the button that closes the sheet of a phone. */
    total: number;
}

/** The filters of a public list: a column on a wide screen, a sheet behind one button on a narrow one. */
export default function FilterPanel({ search, onSearch, searchPlaceholder, fields, more = [], count, onClear, total }: FilterPanelProps) {
    const { t } = useTranslation();
    const [sheetOpen, setSheetOpen] = useState(false);

    const clear = count > 0 && (
        <button type="button" onClick={onClear} className="shrink-0 rounded text-sm font-medium text-primary-700 underline-offset-4 hover:underline dark:text-primary-300">{t('common.filters.clear')}</button>
    );
    const title = <>{t('common.filters.title')}{count > 0 && <span className="tabular-nums"> ({count})</span>}</>;

    return (
        <div className="rounded-xl border border-border bg-surface p-4">
            <div className="relative">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
                <input
                    type="text" value={search} onChange={e => onSearch(e.target.value)} placeholder={searchPlaceholder} aria-label={searchPlaceholder}
                    className={cn('min-h-11 w-full rounded-lg border border-input-border bg-input-bg pl-10 text-base text-text placeholder:text-text-subtle focus:border-input-focus focus:outline-none sm:text-sm', search ? 'pr-10' : 'pr-3')}
                />
                {search && (
                    <button type="button" onClick={() => onSearch('')} aria-label={t('common.actions.clear_keyword', undefined, 'Xóa từ khóa')} className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-2 text-text-muted hover:text-text">
                        <X className="h-4 w-4" />
                    </button>
                )}
            </div>

            <div className="mt-3 flex items-center justify-between gap-3 lg:hidden">
                <button type="button" onClick={() => setSheetOpen(true)} aria-haspopup="dialog" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-3.5 text-sm font-semibold text-text hover:border-border-hover">
                    <SlidersHorizontal className="h-4 w-4 text-text-muted" aria-hidden="true" />{title}
                </button>
                {clear}
            </div>

            <div className="mt-5 hidden lg:block">
                <div className="flex items-baseline justify-between gap-3 border-b border-border pb-3">
                    <h2 className="text-sm font-semibold text-text">{title}</h2>
                    {clear}
                </div>
                <Fields fields={fields} more={more} />
            </div>

            {sheetOpen && (
                <Sheet title={title} label={t('common.filters.title')} clear={clear} onClose={() => setSheetOpen(false)} footer={t('common.filters.show', { count: total })}>
                    <Fields fields={fields} more={more} />
                </Sheet>
            )}
        </div>
    );
}

function Fields({ fields, more }: { fields: FilterField[]; more: FilterField[] }) {
    const { t } = useTranslation();
    const hidden = more.filter(f => f.active).length;
    const [open, setOpen] = useState(hidden > 0);
    return (
        <div className="space-y-4 pt-4">
            {fields.map(f => <Field key={f.key} label={f.label} control={f.control} />)}
            {open && more.map(f => <Field key={f.key} label={f.label} control={f.control} />)}
            {more.length > 0 && (
                <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-h-10 w-full items-center justify-between rounded-lg text-sm font-medium text-text-muted hover:text-text">
                    <span>{open ? t('common.filters.less') : t('common.filters.more')}{!open && hidden > 0 && ` (${hidden})`}</span>
                    <ChevronDown className={cn('h-4 w-4 transition-transform duration-150', open && 'rotate-180')} aria-hidden="true" />
                </button>
            )}
        </div>
    );
}

function Field({ label, control }: Pick<FilterField, 'label' | 'control'>) {
    return (
        <div>
            <p className="mb-1.5 text-xs font-semibold text-text-muted" aria-hidden="true">{label}</p>
            {control}
        </div>
    );
}

/** Slides up on a phone and in from the right on a tablet. The pickers inside open above it. */
function Sheet({ title, label, clear, onClose, footer, children }: { title: ReactNode; label: string; clear: ReactNode; onClose: () => void; footer: string; children: ReactNode }) {
    const { t } = useTranslation();
    const panelRef = useRef<HTMLDivElement>(null);
    const close = useRef(onClose);
    useEffect(() => { close.current = onClose; });

    useEffect(() => {
        const before = document.activeElement as HTMLElement | null;
        const overflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        panelRef.current?.focus({ preventScroll: true });
        const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') close.current(); };
        const wide = window.matchMedia('(min-width: 1024px)'); // the column is back: the sheet has no use
        const onWide = () => { if (wide.matches) close.current(); };
        window.addEventListener('keydown', onKey);
        wide.addEventListener('change', onWide);
        return () => {
            document.body.style.overflow = overflow;
            window.removeEventListener('keydown', onKey);
            wide.removeEventListener('change', onWide);
            before?.focus({ preventScroll: true });
        };
    }, []);

    const onTab = (event: KeyboardEvent) => {
        if (event.key !== 'Tab' || !panelRef.current?.contains(event.target as Node)) return;
        const items = [...panelRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled])')].filter(el => el.offsetParent !== null);
        const [first, last] = [items[0], items[items.length - 1]];
        if (event.shiftKey ? document.activeElement === first || document.activeElement === panelRef.current : document.activeElement === last) {
            event.preventDefault();
            (event.shiftKey ? last : first)?.focus();
        }
    };

    return createPortal(
        <div className="fixed inset-0 z-250" onKeyDown={onTab}>
            <div className="absolute inset-0 bg-text/50 animate-in fade-in duration-200 dark:bg-background/80" onClick={onClose} aria-hidden="true" />
            <div
                ref={panelRef} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}
                className="absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-2xl border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] text-text outline-none animate-in slide-in-from-bottom duration-250 sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-96 sm:rounded-none sm:border-l sm:border-t-0 sm:slide-in-from-right"
            >
                <div className="flex shrink-0 items-center gap-4 border-b border-border py-2 pl-4 pr-2">
                    <h2 className="flex-1 text-base font-semibold">{title}</h2>
                    {clear}
                    <button type="button" onClick={onClose} aria-label={t('contact.common.close')} className="rounded-lg p-2.5 text-text-muted hover:bg-surface-hover hover:text-text"><X className="h-4 w-4" /></button>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">{children}</div>
                <div className="shrink-0 border-t border-border p-4">
                    <button type="button" onClick={onClose} className={cn(btnPrimary, 'min-h-11 w-full')}>{footer}</button>
                </div>
            </div>
        </div>,
        document.body,
    );
}
