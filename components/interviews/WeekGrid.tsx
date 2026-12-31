'use client';

import { useEffect, useRef, useState } from 'react';
import { Skeleton } from '@/components/ui/Skeleton';
import type { InterviewRound } from '@/features/interview/interview.service';
import { clock, dayLabel, dayOf, daysFrom, hoursOf, minutesOf, placeDay, shortDay } from '@/features/interview/schedule';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';
import { ROUND_LOOK, RoundIcons, useRoundLabel } from './roundStatus';

/** Pixels per hour: a one-hour round holds four lines of text, enough for a name in half a column. */
const HOUR = 72;
/** More rounds than this at once do not fit in a column: the rest is behind "+2". */
const MAX_LANES = 3;
const COLUMNS = 'grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]';

/** The week as a timetable. rounds is null while they load: the same frame stays in place. */
export default function WeekGrid({ monday, rounds, clashes, onOpen, onMore }: {
    monday: string;
    rounds: InterviewRound[] | null;
    clashes: Set<string>;
    onOpen: (round: InterviewRound) => void;
    /** Opens the full list of a day. */
    onMore: (day: string) => void;
}) {
    const { t } = useTranslation();
    const labelOf = useRoundLabel();
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 60_000);
        return () => clearInterval(timer);
    }, []);

    const today = dayOf(now);

    // On a narrow screen the week scrolls sideways: start at today, not at Monday.
    const frame = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const column = frame.current?.querySelector<HTMLElement>('[aria-current="date"]');
        if (frame.current) frame.current.scrollLeft = column ? column.offsetLeft - 56 : 0;
    }, [monday]);

    const days = daysFrom(monday, 7);
    const [from, to] = hoursOf(rounds || []);
    const top = (minutes: number) => ((minutes - from * 60) / 60) * HOUR;
    const nowAt = top(minutesOf(now));
    const height = (to - from) * HOUR;

    const block = (p: ReturnType<typeof placeDay>[number]) => {
        const { round, start, end, lane, lanes } = p;
        const size = Math.max(24, top(end) - top(start) - 2);
        const shown = Math.min(lanes, MAX_LANES);
        const look = ROUND_LOOK[round.status];
        const label = labelOf(round, clashes);
        const isShort = size < 40;
        const name = cn('font-semibold', round.status === 'cancelled' && 'line-through');
        return (
            <li key={round.id} className="absolute px-0.5" style={{ top: top(start) + 1, height: size, left: `${(lane / shown) * 100}%`, width: `${100 / shown}%` }}>
                <button
                    type="button" onClick={() => onOpen(round)} aria-label={label} title={label}
                    className={cn('flex h-full w-full flex-col overflow-hidden rounded-md border text-left text-xs leading-4 transition-colors', lanes > 1 ? 'px-0.5' : 'px-1.5', isShort ? 'justify-center' : 'py-0.5', look.className)}
                >
                    <span className={cn('flex w-full items-center', lanes > 1 ? 'gap-px' : 'gap-1')}>
                        <span className="min-w-0 flex-1 truncate tabular-nums">
                            {clock(start)}{isShort ? <> <span className={name}>{round.candidate_name}</span></> : null}
                        </span>
                        <RoundIcons round={round} clashes={clashes} className={lanes > 1 ? 'gap-0' : undefined} />
                    </span>
                    {!isShort && <span className={cn('w-full wrap-break-word', name)}>{round.candidate_name}</span>}
                    {!isShort && lanes === 1 && <span className={cn('w-full', round.status === 'scheduled' && size >= 68 ? 'line-clamp-2' : 'truncate')}>{round.round_name}</span>}
                    {!isShort && lanes === 1 && round.status !== 'scheduled' && <span className="w-full truncate">{t(`contact.status.${round.status}`)}</span>}
                </button>
            </li>
        );
    };

    return (
        <div ref={frame} className="relative overflow-x-auto rounded-xl border border-border bg-surface" aria-busy={rounds === null}>
            <div className="min-w-224">
                <div className={cn(COLUMNS, 'border-b border-border')}>
                    <span className="sticky left-0 z-20 bg-surface" />
                    {days.map(day => (
                        <p key={day} className={cn('border-l border-border px-2 py-1.5 text-center text-sm', day === today ? 'bg-primary-50 font-semibold text-primary-700 dark:bg-primary-500/15 dark:text-primary-300' : 'text-text')} aria-current={day === today ? 'date' : undefined}>
                            <span className={cn('block text-xs', day !== today && 'text-text-muted')}>{dayLabel(day, { weekday: 'short' })}</span> <span className="block font-semibold tabular-nums">{shortDay(day)}</span>
                        </p>
                    ))}
                </div>
                <div className={COLUMNS} style={{ height: height + 12 }}>
                    <div className="sticky left-0 z-20 bg-surface" aria-hidden="true">
                        {Array.from({ length: to - from + 1 }, (_, i) => (
                            <span key={i} className={cn('absolute right-2 text-xs tabular-nums text-text-muted', i === 0 ? 'translate-y-0.5' : '-translate-y-1/2')} style={{ top: i * HOUR }}>{clock((from + i) * 60)}</span>
                        ))}
                    </div>
                    {days.map((day, column) => {
                        const placed = placeDay((rounds || []).filter(r => dayOf(r.scheduled_time) === day));
                        const hidden = placed.filter(p => p.lanes > MAX_LANES && p.lane >= MAX_LANES - 1);
                        return (
                            <section key={day} aria-label={dayLabel(day, { weekday: 'long', day: 'numeric', month: 'long' })} className="relative border-l border-border">
                                <div aria-hidden="true">
                                    {Array.from({ length: to - from }, (_, i) => <div key={i} className="border-b border-border/60" style={{ height: HOUR }} />)}
                                </div>
                                {rounds === null && column % 2 === 0 && <Skeleton aria-hidden="true" className="absolute inset-x-1" style={{ top: (1 + column / 2) * HOUR, height: HOUR }} />}
                                {placed.length > 0 && <ul className="absolute inset-0">{placed.filter(p => !hidden.includes(p)).map(block)}</ul>}
                                {hidden.length > 0 && (
                                    <button type="button" onClick={() => onMore(day)} className="absolute right-0.5 w-[calc(33.333%-4px)] rounded-md border border-border bg-surface py-1 text-xs font-semibold text-primary-700 hover:border-border-hover dark:text-primary-300" style={{ top: top(hidden[0].start) + 1 }}>
                                        {t('contact.schedule.more', { count: hidden.length })}
                                    </button>
                                )}
                                {day === today && nowAt >= 0 && nowAt <= height && (
                                    <div className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-primary-600 dark:border-primary-400" style={{ top: nowAt }} aria-hidden="true">
                                        <span className="absolute -left-px -top-1.25 h-2 w-2 rounded-sm bg-primary-600 dark:bg-primary-400" />
                                    </div>
                                )}
                            </section>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
