'use client';

import EmptyState from '@/components/ui/EmptyState';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, CalendarDays, CalendarRange, ChevronLeft, ChevronRight, List } from 'lucide-react';
import { CandidateAnswer } from '@/components/candidates/CandidateAnswer';
import RoundCandidateModal from '@/components/candidates/RoundCandidateModal';
import ScorecardModal from '@/components/candidates/ScorecardModal';
import MonthGrid from '@/components/interviews/MonthGrid';
import RoundActions from '@/components/interviews/RoundActions';
import RoundDetails from '@/components/interviews/RoundDetails';
import { RoundLegend } from '@/components/interviews/roundStatus';
import WeekGrid from '@/components/interviews/WeekGrid';
import OnQueryParam from '@/components/shared/OnQueryParam';
import { btnSmall } from '@/components/ui/Dialog';
import LoadError from '@/components/ui/LoadError';
import { RowListSkeleton } from '@/components/ui/Skeletons';
import { InterviewRound, interviewService } from '@/features/interview/interview.service';
import { addDays, addMonths, dayLabel, dayOf, daysFrom, firstOfMonth, mondayOf, monthGrid, overlapping, shortDay, startOf, timeRange } from '@/features/interview/schedule';
import { useJobList } from '@/features/job/useJob';
import { useIsPhone } from '@/hooks/useIsPhone';
import { useShortcut } from '@/hooks/useShortcut';
import { useStoredValue } from '@/hooks/useStoredValue';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';

const VIEWS = ['week', 'month', 'list'] as const;
type View = (typeof VIEWS)[number];
const VIEW_ICONS = { week: CalendarRange, month: CalendarDays, list: List };

/** Interviews of the company by week, by month or as a list, in Vietnam time. */
export default function InterviewsPage() {
    const { t } = useTranslation();
    const { jobs } = useJobList();
    const isPhone = useIsPhone();
    const [stored, setView] = useStoredValue('interviews_view');
    const view: View = VIEWS.find(v => v === stored) || (isPhone ? 'list' : 'week');
    const [day, setDay] = useState(() => dayOf(Date.now()));
    const [isMine, setIsMine] = useState(false);
    const [openId, setOpenId] = useState<string | null>(null);
    const [reading, setReading] = useState<InterviewRound | null>(null);
    const [scoring, setScoring] = useState<InterviewRound | null>(null);

    const isMonth = view === 'month';
    const monday = mondayOf(day);
    const month = firstOfMonth(day);
    const grid = isMonth ? monthGrid(day) : { from: monday, days: 7 };
    const from = startOf(grid.from);
    const to = startOf(addDays(grid.from, grid.days));

    // What was loaded, with the range it belongs to: another week shows its outline, never the rounds of the last one.
    const range = `${from} ${to} ${isMine}`;
    const [loaded, setLoaded] = useState<{ range: string; rounds: InterviewRound[] } | null>(null);
    const [failed, setFailed] = useState<string | null>(null);
    const [attempt, setAttempt] = useState(0);
    const rounds = loaded?.range === range ? loaded.rounds : null;
    const hasError = !rounds && failed === range;

    const load = useCallback(() => interviewService.list({ from, to, interviewer: isMine ? 'me' : undefined })
        .then(rows => ({ range: `${from} ${to} ${isMine}`, rounds: rows })), [from, to, isMine]);

    useEffect(() => {
        let cancelled = false;
        load().then(result => { if (!cancelled) { setLoaded(result); setFailed(null); } }).catch(() => { if (!cancelled) setFailed(`${from} ${to} ${isMine}`); });
        return () => { cancelled = true; };
    }, [load, attempt, from, to, isMine]);

    const step = (count: number) => setDay(isMonth ? addMonths(day, count) : addDays(day, count * 7));
    const goToday = () => setDay(dayOf(Date.now()));
    useShortcut('week_prev', () => step(-1));
    useShortcut('week_next', () => step(1));
    useShortcut('week_today', goToday);

    /** "+2 more" opens the list at that day. */
    const jumpTo = useRef<string | null>(null);
    const openDay = (next: string) => { jumpTo.current = next; setDay(next); setView('list'); };
    useEffect(() => {
        if (view !== 'list' || !rounds || !jumpTo.current) return;
        const heading = document.getElementById(`day-${jumpTo.current}`);
        jumpTo.current = null;
        heading?.scrollIntoView({ block: 'start' });
        heading?.focus({ preventScroll: true });
    }, [view, rounds]);

    const clashes = overlapping(rounds || []);
    const opened = rounds?.find(r => r.id === openId);
    const today = dayOf(Date.now());
    const isNow = isMonth ? month === firstOfMonth(today) : monday === mondayOf(today);
    const sunday = addDays(monday, 6);
    const title = isMonth ? dayLabel(month, { month: 'long', year: 'numeric' })
        : `${shortDay(monday)}${monday.slice(0, 4) === sunday.slice(0, 4) ? '' : `/${monday.slice(0, 4)}`} - ${shortDay(sunday)}/${sunday.slice(0, 4)}`;
    const word = (key: string) => t(`contact.schedule.${key}${isMonth ? '_month' : ''}`);

    const choice = (isOn: boolean) => cn('flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold transition-colors', isOn ? 'bg-primary-50 text-primary-700 dark:bg-primary-500/15 dark:text-primary-300' : 'bg-surface text-text-muted hover:bg-surface-hover hover:text-text');
    const group = 'flex divide-x divide-border overflow-hidden rounded-lg border border-border';

    const actions = (r: InterviewRound) => <RoundActions round={r} canOpenJob={jobs.some(j => j.id === r.job_id)} onRead={() => setReading(r)} onScore={() => setScoring(r)} />;

    const list = () => {
        const days = daysFrom(monday, 7).map(d => ({ d, rows: (rounds || []).filter(r => dayOf(r.scheduled_time) === d) })).filter(x => x.rows.length > 0);
        if (!days.length) return <EmptyState art="calendar" title={t('contact.schedule.empty')} description={t('contact.schedule.empty_hint')} />;
        return days.map(({ d, rows }) => (
            <section key={d}>
                <h2 id={`day-${d}`} tabIndex={-1} className="mb-2 scroll-mt-20 text-sm font-semibold outline-none first-letter:uppercase">{dayLabel(d, { weekday: 'long', day: '2-digit', month: '2-digit' })}</h2>
                <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
                    {rows.map(r => (
                        <li key={r.id} className="grid gap-3 px-4 py-4 text-sm md:grid-cols-[7rem_1fr_auto]">
                            <p className={`font-semibold tabular-nums ${r.status === 'cancelled' ? 'text-text-muted line-through' : ''}`}>{timeRange(r)}</p>
                            <div className="min-w-0">
                                <p className="font-semibold">{r.candidate_name}</p>
                                <p className="text-text-muted">{r.round_name} · {r.job_title}</p>
                                <p className="text-text-muted">{t('contact.schedule.interviewers', { names: (r.interviewer_names || []).join(', ') })}</p>
                                {r.location && <p className="wrap-break-word text-text-muted">{r.location}</p>}
                                {r.status === 'scheduled' ? <CandidateAnswer response={r.candidate_response} /> : <p className="mt-1 text-xs font-semibold">{t(`contact.status.${r.status}`)}</p>}
                                {clashes.has(r.id) && <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold"><AlertTriangle className="h-4 w-4 text-warning-600 dark:text-warning-400" /> {t('contact.schedule.overlap')}</p>}
                            </div>
                            <div className="flex flex-wrap content-start gap-2 md:max-w-72 md:justify-end">{actions(r)}</div>
                        </li>
                    ))}
                </ul>
            </section>
        ));
    };

    return (
        <div className="space-y-6 pb-8 text-text">
            <OnQueryParam name="date" onValue={value => { const time = new Date(value).getTime(); if (!Number.isNaN(time)) setDay(dayOf(time)); }} />
            <header>
                <h1 className="text-2xl font-semibold">{t('contact.schedule.title')}</h1>
                <p className="mt-1 max-w-prose text-sm text-text-muted">{t('contact.schedule.subtitle')}</p>
            </header>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => step(-1)} aria-label={word('prev')} title={`${word('prev')} (←)`} className={btnSmall}><ChevronLeft className="h-4 w-4" /></button>
                    <p className="min-w-40 text-center text-sm font-semibold tabular-nums first-letter:uppercase" aria-live="polite">{title}</p>
                    <button type="button" onClick={() => step(1)} aria-label={word('next')} title={`${word('next')} (→)`} className={btnSmall}><ChevronRight className="h-4 w-4" /></button>
                    {!isNow && <button type="button" onClick={goToday} title={`${word('this_week')} (T)`} className={btnSmall}>{word('this_week')}</button>}
                </div>
                <div className="flex flex-wrap gap-3">
                    <div role="group" aria-label={t('contact.schedule.view_as')} className={group}>
                        {VIEWS.map(v => {
                            const Icon = VIEW_ICONS[v];
                            return <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={choice(view === v)}><Icon className="hidden h-4 w-4 sm:block" aria-hidden="true" /> {t(`contact.schedule.views.${v}`)}</button>;
                        })}
                    </div>
                    <div role="group" aria-label={t('contact.schedule.whose')} className={group}>
                        <button type="button" aria-pressed={!isMine} onClick={() => setIsMine(false)} className={choice(!isMine)}>{t('contact.schedule.all')}</button>
                        <button type="button" aria-pressed={isMine} onClick={() => setIsMine(true)} className={choice(isMine)}>{t('contact.schedule.mine')}</button>
                    </div>
                </div>
            </div>

            {hasError ? <LoadError onRetry={() => { setFailed(null); setAttempt(n => n + 1); }} />
                : view === 'list' ? (rounds ? list() : <RowListSkeleton items={5} />)
                    : (
                        <div className="space-y-3">
                            {rounds?.length === 0 && <p role="status" className="text-sm text-text-muted">{word('empty')}. {t('contact.schedule.empty_hint')}</p>}
                            {isMonth
                                ? <MonthGrid month={month} rounds={rounds} clashes={clashes} onOpen={r => setOpenId(r.id)} onDay={openDay} />
                                : <WeekGrid monday={monday} rounds={rounds} clashes={clashes} onOpen={r => setOpenId(r.id)} onMore={openDay} />}
                            <RoundLegend />
                        </div>
                    )}

            {/* The details wait under the application and the scorecard, and come back when those close. */}
            {opened && !reading && !scoring && <RoundDetails round={opened} clashes={clashes} onClose={() => setOpenId(null)}>{actions(opened)}</RoundDetails>}
            {reading && <RoundCandidateModal roundId={reading.id} name={reading.candidate_name || ''} onClose={() => setReading(null)} />}
            {scoring && (
                <ScorecardModal roundId={scoring.id} title={`${scoring.candidate_name || ''}, ${scoring.round_name}`} onClose={() => setScoring(null)}
                    onSaved={() => { load().then(setLoaded).catch(() => { /* the calendar keeps the old count */ }); }} />
            )}
        </div>
    );
}
