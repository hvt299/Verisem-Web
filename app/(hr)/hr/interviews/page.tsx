'use client';

import EmptyState from '@/components/ui/EmptyState';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, CalendarPlus, ChevronLeft, ChevronRight, ExternalLink, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { CandidateAnswer } from '@/components/candidates/CandidateAnswer';
import RoundCandidateModal from '@/components/candidates/RoundCandidateModal';
import ScorecardModal from '@/components/candidates/ScorecardModal';
import { btnSmall } from '@/components/ui/Dialog';
import { ROUTES } from '@/constants/routes';
import { InterviewRound, interviewService } from '@/features/interview/interview.service';
import OnQueryParam from '@/components/shared/OnQueryParam';
import { useJobList } from '@/features/job/useJob';
import { useShortcut } from '@/hooks/useShortcut';
import { currentLocale } from '@/lib/i18n-label';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError, downloadFile } from '@/utils/download';

const mondayOf = (date: Date) => {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d;
};
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** Ids of the scheduled rounds at the same time as another one of the same person. */
const overlapping = (rounds: InterviewRound[]): Set<string> => {
    const open = rounds.filter(r => r.status === 'scheduled').map(r => {
        const start = new Date(r.scheduled_time).getTime();
        return { ...r, start, end: start + (r.duration_minutes || 60) * 60_000 };
    });
    const found = new Set<string>();
    open.forEach((a, i) => open.slice(i + 1).forEach(b => {
        const samePerson = a.application_id === b.application_id || a.interviewers.some(x => b.interviewers.includes(x));
        if (samePerson && a.start < b.end && b.start < a.end) { found.add(a.id); found.add(b.id); }
    }));
    return found;
};

/** Interviews of the company by week; the API existed since group 3 without a page. */
export default function InterviewsPage() {
    const { t } = useTranslation();
    const { jobs } = useJobList();
    const [week, setWeek] = useState(() => mondayOf(new Date()));
    const [isMine, setIsMine] = useState(false);
    const [rounds, setRounds] = useState<InterviewRound[] | null>(null);
    const [reading, setReading] = useState<InterviewRound | null>(null);
    const [scoring, setScoring] = useState<InterviewRound | null>(null);

    const load = useCallback(() => interviewService.list({
        from: week.toISOString(), to: addDays(week, 7).toISOString(), interviewer: isMine ? 'me' : undefined,
    }), [week, isMine]);

    useEffect(() => {
        let cancelled = false;
        load().then(rows => { if (!cancelled) setRounds(rows); }).catch(e => {
            if (cancelled) return;
            setRounds([]);
            toast.error(apiError(e, t('contact.schedule.load_error')));
        });
        return () => { cancelled = true; };
    }, [load, t]);

    const show = (change: () => void) => { setRounds(null); change(); };
    const goTo = (day: Date) => { if (mondayOf(day).getTime() !== week.getTime()) show(() => setWeek(mondayOf(day))); };
    useShortcut('week_prev', () => goTo(addDays(week, -7)));
    useShortcut('week_next', () => goTo(addDays(week, 7)));
    useShortcut('week_today', () => goTo(new Date()));
    const locale = currentLocale();
    const clashes = overlapping(rounds || []);
    const days = Array.from({ length: 7 }, (_, i) => addDays(week, i))
        .map(day => ({ day, rows: (rounds || []).filter(r => new Date(r.scheduled_time).toDateString() === day.toDateString()) }))
        .filter(d => d.rows.length > 0);
    const time = (value: number) => new Date(value).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
    const filter = (mine: boolean) => `px-3 py-1.5 text-sm font-semibold ${isMine === mine ? 'bg-primary-600 text-white' : 'bg-surface text-text hover:bg-surface-hover'}`;

    const card = (r: InterviewRound) => {
        const start = new Date(r.scheduled_time).getTime();
        return (
            <li key={r.id} className="grid gap-3 px-4 py-4 text-sm md:grid-cols-[7rem_1fr_auto]">
                <p className={`font-semibold tabular-nums ${r.status === 'cancelled' ? 'text-text-muted line-through' : ''}`}>{time(start)} - {time(start + (r.duration_minutes || 60) * 60_000)}</p>
                <div className="min-w-0">
                    <p className="font-semibold">{r.candidate_name}</p>
                    <p className="text-text-muted">{r.round_name} · {r.job_title}</p>
                    <p className="text-text-muted">{t('contact.schedule.interviewers', { names: (r.interviewer_names || []).join(', ') })}</p>
                    {r.location && <p className="wrap-break-word text-text-muted">{r.location}</p>}
                    {r.status === 'scheduled' ? <CandidateAnswer response={r.candidate_response} /> : <p className="mt-1 text-xs font-semibold">{t(`contact.status.${r.status}`)}</p>}
                    {clashes.has(r.id) && <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold"><AlertTriangle className="h-4 w-4 text-warning-600 dark:text-warning-400" /> {t('contact.schedule.overlap')}</p>}
                </div>
                <div className="flex flex-wrap content-start gap-2 md:max-w-72 md:justify-end">
                    <button type="button" onClick={() => setReading(r)} className={btnSmall}>{t('contact.schedule.view')}</button>
                    {(r.status === 'scheduled' || r.status === 'completed') && <button type="button" onClick={() => setScoring(r)} className={btnSmall}>{t('contact.schedule.scorecard')} {r.feedback_by?.length || 0}/{r.interviewers.length}</button>}
                    {r.status === 'scheduled' && (
                        <button type="button" onClick={() => downloadFile({ url: `/interviews/${r.id}/calendar.ics` }, t('contact.download.error'))} className={btnSmall}><CalendarPlus className="h-3.5 w-3.5" /> {t('contact.schedule.calendar')}</button>
                    )}
                    {r.status === 'scheduled' && r.meeting_url && /^https?:\/\//i.test(r.meeting_url) && (
                        <a href={r.meeting_url} target="_blank" rel="noopener noreferrer" className={btnSmall}><ExternalLink className="h-3.5 w-3.5" /> {t('contact.schedule.join')}</a>
                    )}
                    {jobs.some(j => j.id === r.job_id) && <Link href={`${ROUTES.HR_JOB_DETAIL(r.job_id)}?rounds=${r.application_id}`} className={btnSmall}>{t('contact.schedule.open_job')}</Link>}
                </div>
            </li>
        );
    };

    return (
        <div className="space-y-6 pb-8 text-text">
            <OnQueryParam name="date" onValue={value => { const day = new Date(value); if (!Number.isNaN(day.getTime())) goTo(day); }} />
            <header>
                <h1 className="text-2xl font-semibold">{t('contact.schedule.title')}</h1>
                <p className="mt-1 max-w-prose text-sm text-text-muted">{t('contact.schedule.subtitle')}</p>
            </header>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => goTo(addDays(week, -7))} aria-label={t('contact.schedule.prev')} title={`${t('contact.schedule.prev')} (←)`} className={btnSmall}><ChevronLeft className="h-4 w-4" /></button>
                    <p className="min-w-44 text-center text-sm font-semibold tabular-nums">{week.toLocaleDateString(locale)} - {addDays(week, 6).toLocaleDateString(locale)}</p>
                    <button type="button" onClick={() => goTo(addDays(week, 7))} aria-label={t('contact.schedule.next')} title={`${t('contact.schedule.next')} (→)`} className={btnSmall}><ChevronRight className="h-4 w-4" /></button>
                    {week.getTime() !== mondayOf(new Date()).getTime() && <button type="button" onClick={() => goTo(new Date())} title={`${t('contact.schedule.this_week')} (T)`} className={btnSmall}>{t('contact.schedule.this_week')}</button>}
                </div>
                <div role="group" aria-label={t('contact.schedule.whose')} className="flex overflow-hidden rounded-lg border border-border">
                    <button type="button" aria-pressed={!isMine} onClick={() => { if (isMine) show(() => setIsMine(false)); }} className={filter(false)}>{t('contact.schedule.all')}</button>
                    <button type="button" aria-pressed={isMine} onClick={() => { if (!isMine) show(() => setIsMine(true)); }} className={filter(true)}>{t('contact.schedule.mine')}</button>
                </div>
            </div>

            {rounds === null ? (
                <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary-600 dark:text-primary-400" /></div>
            ) : days.length === 0 ? (
                <EmptyState art="calendar" title={t('contact.schedule.empty')} description={t('contact.schedule.empty_hint')} />
            ) : days.map(({ day, rows }) => (
                <section key={day.toDateString()}>
                    <h2 className="mb-2 text-sm font-semibold">{day.toLocaleDateString(locale, { weekday: 'long', day: '2-digit', month: '2-digit' })}</h2>
                    <ul className="divide-y divide-border rounded-lg border border-border bg-surface">{rows.map(card)}</ul>
                </section>
            ))}

            {reading && <RoundCandidateModal roundId={reading.id} name={reading.candidate_name || ''} onClose={() => setReading(null)} />}
            {scoring && (
                <ScorecardModal roundId={scoring.id} title={`${scoring.candidate_name || ''}, ${scoring.round_name}`} onClose={() => setScoring(null)}
                    onSaved={() => { load().then(setRounds).catch(() => { /* the list keeps the old count */ }); }} />
            )}
        </div>
    );
}
