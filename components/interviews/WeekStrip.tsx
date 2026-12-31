'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import LoadError from '@/components/ui/LoadError';
import Panel, { PanelLink } from '@/components/ui/Panel';
import { Skeleton } from '@/components/ui/Skeleton';
import { ROUTES } from '@/constants/routes';
import { InterviewRound, interviewService } from '@/features/interview/interview.service';
import { addDays, clock, dayLabel, dayOf, daysFrom, minutesOf, mondayOf, shortDay, startOf } from '@/features/interview/schedule';
import { useLoadState } from '@/hooks/useLoadState';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';

const MAX_LINES = 2;

/** This week's interviews on a dashboard: one cell a day, each opens the calendar on that day. */
export default function WeekStrip({ mine }: { /** Only the rounds this person sits on. */ mine?: boolean }) {
    const { t } = useTranslation();
    const [today] = useState(() => dayOf(Date.now()));
    const monday = mondayOf(today);
    const [rounds, setRounds] = useState<InterviewRound[]>([]);
    const { isLoading, setIsLoading, hasError, setHasError, attempt, retry } = useLoadState();

    useEffect(() => {
        let cancelled = false;
        interviewService.list({ from: startOf(monday), to: startOf(addDays(monday, 7)), interviewer: mine ? 'me' : undefined })
            .then(rows => { if (!cancelled) setRounds(rows.filter(r => r.status !== 'cancelled')); })
            .catch(() => { if (!cancelled) setHasError(true); })
            .finally(() => { if (!cancelled) setIsLoading(false); });
        return () => { cancelled = true; };
    }, [monday, mine, attempt, setHasError, setIsLoading]);

    return (
        <Panel flush title={t(mine ? 'contact.schedule.strip_mine' : 'contact.schedule.strip')} action={<PanelLink href={ROUTES.HR_INTERVIEWS}>{t('contact.schedule.open')}</PanelLink>}>
            {hasError ? <LoadError compact onRetry={retry} /> : (
                <div className="@container">
                    <ul className="-mt-px @2xl:mt-0 @2xl:grid @2xl:grid-cols-7" aria-busy={isLoading}>
                        {daysFrom(monday, 7).map(day => {
                            const rows = rounds.filter(r => dayOf(r.scheduled_time) === day);
                            const isToday = day === today;
                            return (
                                <li key={day} className={cn('min-w-0 border-t border-border @2xl:border-l @2xl:border-t-0 @2xl:first:border-l-0', !rows.length && 'hidden @2xl:block')}>
                                    <Link href={`${ROUTES.HR_INTERVIEWS}?date=${day}`} aria-label={`${dayLabel(day, { weekday: 'long', day: 'numeric', month: 'long' })}: ${t('contact.schedule.count', { count: rows.length })}`}
                                        className={cn('flex h-full gap-4 px-5 py-3 transition-colors hover:bg-surface-hover @2xl:min-h-24 @2xl:flex-col @2xl:gap-1.5 @2xl:px-3', isToday && 'bg-primary-50 hover:bg-primary-100 dark:bg-primary-500/10 dark:hover:bg-primary-500/20')}>
                                        <span className={cn('w-20 shrink-0 text-xs tabular-nums @2xl:w-auto', isToday ? 'font-semibold text-primary-700 dark:text-primary-300' : 'text-text-muted')}>{dayLabel(day, { weekday: 'short' })} {shortDay(day)}</span>
                                        {isLoading ? <Skeleton className="h-4 w-full" /> : rows.length === 0 ? <span className="text-xs text-text-muted">-</span> : (
                                            <span className="min-w-0 flex-1 space-y-1">
                                                {rows.slice(0, MAX_LINES).map(r => <span key={r.id} className="line-clamp-2 text-xs text-text"><span className="tabular-nums">{clock(minutesOf(r.scheduled_time))}</span> <span className="font-semibold">{r.candidate_name}</span></span>)}
                                                {rows.length > MAX_LINES && <span className="block text-xs font-semibold text-primary-700 dark:text-primary-300">{t('contact.schedule.more', { count: rows.length - MAX_LINES })}</span>}
                                            </span>
                                        )}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                    {!isLoading && rounds.length === 0 && <p className="px-5 py-3 text-sm text-text-muted @2xl:border-t @2xl:border-border">{t('contact.schedule.empty')}.</p>}
                </div>
            )}
        </Panel>
    );
}
