'use client';

import { Skeleton } from '@/components/ui/Skeleton';
import type { InterviewRound } from '@/features/interview/interview.service';
import { clock, dayLabel, dayOf, daysFrom, minutesOf, monthGrid } from '@/features/interview/schedule';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';
import { ROUND_LOOK, RoundIcons, useRoundLabel } from './roundStatus';

const MAX_LINES = 3;

/** The month: up to three rounds a day, the rest behind "+2 more". Where it is narrow a day only shows how many. */
export default function MonthGrid({ month, rounds, clashes, onOpen, onDay }: {
    month: string;
    rounds: InterviewRound[] | null;
    clashes: Set<string>;
    onOpen: (round: InterviewRound) => void;
    onDay: (day: string) => void;
}) {
    const { t } = useTranslation();
    const labelOf = useRoundLabel();
    const grid = monthGrid(month);
    const days = daysFrom(grid.from, grid.days);
    const today = dayOf(Date.now());

    return (
        <div className="@container overflow-hidden rounded-xl border border-border bg-surface" aria-busy={rounds === null}>
            <div className="grid grid-cols-7 border-b border-border" aria-hidden="true">
                {days.slice(0, 7).map(day => <p key={day} className="px-1 py-2.5 text-center text-sm text-text-muted">{dayLabel(day, { weekday: 'short' })}</p>)}
            </div>
            <div className="grid grid-cols-7 gap-px bg-border">
                {days.map((day, i) => {
                    const rows = (rounds || []).filter(r => dayOf(r.scheduled_time) === day);
                    const isOther = day.slice(0, 7) !== month.slice(0, 7);
                    // "+1 more" would take the line of the round it hides.
                    const lines = rows.length > MAX_LINES ? rows.slice(0, MAX_LINES - 1) : rows;
                    const name = dayLabel(day, { weekday: 'long', day: 'numeric', month: 'long' });
                    return (
                        <section key={day} aria-label={name} className={cn('min-h-16 p-1 @2xl:min-h-29', isOther ? 'bg-surface-sunken' : 'bg-surface')}>
                            <p className="flex justify-center @2xl:justify-start" aria-current={day === today ? 'date' : undefined}>
                                <span className={cn('flex h-6 min-w-6 items-center justify-center rounded-md px-1 text-xs tabular-nums', day === today ? 'bg-primary-600 font-semibold text-white' : isOther ? 'text-text-muted' : 'font-medium text-text')}>{Number(day.slice(8))}</span>
                            </p>
                            {rounds === null && i % 3 === 1 && <Skeleton aria-hidden="true" className="mt-1 h-5" />}
                            {rows.length > 0 && (
                                <>
                                    <button type="button" onClick={() => onDay(day)} aria-label={`${name}: ${t('contact.schedule.count', { count: rows.length })}`} className="mt-1 flex min-h-8 w-full items-center justify-center rounded-md bg-primary-50 text-sm font-semibold tabular-nums text-primary-700 @2xl:hidden dark:bg-primary-500/15 dark:text-primary-300">{rows.length}</button>
                                    <ul className="mt-1 hidden space-y-1 @2xl:block">
                                        {lines.map(r => {
                                            const label = labelOf(r, clashes);
                                            return (
                                                <li key={r.id}>
                                                    <button type="button" onClick={() => onOpen(r)} aria-label={label} title={label} className={cn('flex w-full items-start gap-1 rounded border px-1 py-0.5 text-left text-xs leading-4 transition-colors', ROUND_LOOK[r.status].className)}>
                                                        <span className="min-w-0 flex-1 wrap-break-word"><span className="tabular-nums">{clock(minutesOf(r.scheduled_time))}</span> <span className={cn('font-semibold', r.status === 'cancelled' && 'line-through')}>{r.candidate_name}</span></span>
                                                        <RoundIcons round={r} clashes={clashes} className="mt-px" />
                                                    </button>
                                                </li>
                                            );
                                        })}
                                        {rows.length > lines.length && (
                                            <li><button type="button" onClick={() => onDay(day)} className="w-full rounded px-1.5 py-0.5 text-left text-xs font-semibold leading-4 text-primary-700 hover:underline dark:text-primary-300">{t('contact.schedule.more', { count: rows.length - lines.length })}</button></li>
                                        )}
                                    </ul>
                                </>
                            )}
                        </section>
                    );
                })}
            </div>
        </div>
    );
}
