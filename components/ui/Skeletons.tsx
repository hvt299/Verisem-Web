'use client';

import type { ReactNode } from 'react';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';
import { Skeleton } from './Skeleton';

/**
 * Outlines shown while content loads, in the shape of that content, so the page does not jump when
 * it arrives. Buttons keep their small spinner; uploads and AI work keep a line that says what is going on.
 */

interface BaseProps { /** What is loading, for a screen reader. */ label?: string; className?: string }

const count = (n: number) => Array.from({ length: n }, (_, i) => i);

function Status({ label, className, children }: BaseProps & { children: ReactNode }) {
    const { t } = useTranslation();
    return <div role="status" aria-label={label || t('common.ui.loading')} className={className}><div aria-hidden="true">{children}</div></div>;
}

const box = 'rounded-xl border border-border bg-surface';

/** Title, one line under it, and the content of a working screen that loads as a whole. */
export function PageSkeleton({ label, filters, children }: BaseProps & { filters?: boolean; children: ReactNode }) {
    return (
        <Status label={label}>
            <div className="mb-6 space-y-2.5"><Skeleton className="h-7 w-64 max-w-full" /><Skeleton className="h-4 w-96 max-w-full" /></div>
            {filters && <Skeleton className="mb-6 h-11 rounded-lg" />}
            {children}
        </Status>
    );
}

/** Cards with a logo: jobs, companies, saved items. */
export function CardListSkeleton({ label, className, items = 4, grid, columns = 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' }: BaseProps & { items?: number; grid?: boolean; columns?: string }) {
    return (
        <Status label={label} className={className}>
            <div className={cn('grid gap-5', grid ? columns : 'grid-cols-1')}>
                {count(grid ? Math.max(items, 6) : items).map(i => (
                    <div key={i} className={cn(box, 'p-5')}>
                        <div className="flex gap-4">
                            <Skeleton className="h-14 w-14 shrink-0 rounded-lg" />
                            <div className="min-w-0 flex-1 space-y-2.5"><Skeleton className="h-5 w-3/4" /><Skeleton className="h-4 w-1/2" /><Skeleton className="h-4 w-2/3" /></div>
                        </div>
                        <div className="mt-4 flex items-center justify-between gap-4 border-t border-border pt-4"><Skeleton className="h-5 w-1/3" /><Skeleton className="h-9 w-24 rounded-lg" /></div>
                    </div>
                ))}
            </div>
        </Status>
    );
}

/** Rows of a list inside one frame: notifications, invitations, members. `bare` is for a frame that is already there. */
export function RowListSkeleton({ label, className, items = 6, bare, avatar }: BaseProps & { items?: number; bare?: boolean; avatar?: boolean }) {
    return (
        <Status label={label} className={className}>
            <div className={cn('divide-y divide-border', !bare && box)}>
                {count(items).map(i => (
                    <div key={i} className="flex items-center gap-4 px-5 py-4">
                        {avatar && <Skeleton className="h-10 w-10 shrink-0 rounded-full!" />}
                        <div className="min-w-0 flex-1 space-y-2"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-3.5 w-3/4" /></div>
                        <Skeleton className="h-5 w-16 shrink-0" />
                    </div>
                ))}
            </div>
        </Status>
    );
}

const WIDTHS = ['w-3/4', 'w-1/2', 'w-2/3', 'w-1/3'];

/** The rows of a table whose header is already on screen: goes straight inside <tbody>. */
export function TableRowsSkeleton({ columns, rows = 8, label }: { columns: number; rows?: number; label?: string }) {
    const { t } = useTranslation();
    return (
        <>
            {count(rows).map(row => (
                <tr key={row} className="border-t border-border">
                    {count(columns).map(col => (
                        <td key={col} className="px-4 py-4">
                            {row === 0 && col === 0 && <span role="status" className="sr-only">{label || t('common.ui.loading')}</span>}
                            <Skeleton className={cn('h-4', WIDTHS[(row + col) % WIDTHS.length])} aria-hidden="true" />
                        </td>
                    ))}
                </tr>
            ))}
        </>
    );
}

/** A whole table, header included. */
export function TableSkeleton({ label, className, columns = 5, rows = 8 }: BaseProps & { columns?: number; rows?: number }) {
    const style = { gridTemplateColumns: `2fr repeat(${columns - 1}, minmax(0, 1fr))` };
    return (
        <Status label={label} className={className}>
            <div className={cn(box, 'divide-y divide-border overflow-hidden')}>
                <div className="grid gap-6 bg-surface-sunken px-5 py-3.5" style={style}>{count(columns).map(i => <Skeleton key={i} className="h-3.5 w-1/2" />)}</div>
                {count(rows).map(row => (
                    <div key={row} className="grid gap-6 px-5 py-4" style={style}>{count(columns).map(col => <Skeleton key={col} className={cn('h-4', WIDTHS[(row + col) % WIDTHS.length])} />)}</div>
                ))}
            </div>
        </Status>
    );
}

/** Labels and fields of a form. */
export function FormSkeleton({ label, className, fields = 6, bare }: BaseProps & { fields?: number; bare?: boolean }) {
    return (
        <Status label={label} className={className}>
            <div className={cn('space-y-6', !bare && cn(box, 'p-5 sm:p-6'))}>
                <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                    {count(fields).map(i => <div key={i} className="space-y-2"><Skeleton className="h-4 w-28" /><Skeleton className="h-11 rounded-lg" /></div>)}
                </div>
                <Skeleton className="h-10 w-32 rounded-lg" />
            </div>
        </Status>
    );
}

/** One item with its header, its text and a side column: a job, a company, an applicant. */
export function DetailSkeleton({ label, className }: BaseProps) {
    return (
        <Status label={label} className={className}>
            <div className={cn(box, 'flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6')}>
                <Skeleton className="h-16 w-16 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1 space-y-3"><Skeleton className="h-7 w-2/3" /><Skeleton className="h-4 w-1/2" /></div>
                <Skeleton className="h-10 w-32 shrink-0 rounded-lg" />
            </div>
            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <div className={cn(box, 'space-y-6 p-5 sm:p-6 lg:col-span-2')}>
                    {count(3).map(i => <div key={i} className="space-y-3"><Skeleton className="h-5 w-40" /><Skeleton className="h-4" /><Skeleton className="h-4 w-11/12" /><Skeleton className="h-4 w-4/5" /></div>)}
                </div>
                <div className={cn(box, 'h-fit space-y-5 p-5 sm:p-6')}>
                    {count(5).map(i => <div key={i} className="space-y-2"><Skeleton className="h-3.5 w-20" /><Skeleton className="h-4 w-2/3" /></div>)}
                </div>
            </div>
        </Status>
    );
}
