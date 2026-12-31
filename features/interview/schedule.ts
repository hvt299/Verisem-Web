import { currentLocale } from '@/lib/i18n-label';
import type { InterviewRound } from './interview.service';

/**
 * Dates of the interview calendar. Everything is in Vietnam time (UTC+7, no summer time), whatever the
 * time zone of the browser. A day is the text "2027-01-05".
 */
const VN_OFFSET = 7 * 3_600_000;
const DAY = 86_400_000;
const utc = (day: string) => new Date(`${day}T00:00:00Z`);
const text = (time: number) => new Date(time).toISOString().slice(0, 10);

export const dayOf = (time: string | number) => text(new Date(time).getTime() + VN_OFFSET);
/** Minutes since midnight. */
export const minutesOf = (time: string | number) => {
    const d = new Date(new Date(time).getTime() + VN_OFFSET);
    return d.getUTCHours() * 60 + d.getUTCMinutes();
};
/** The moment the day begins, for the API. */
export const startOf = (day: string) => new Date(utc(day).getTime() - VN_OFFSET).toISOString();
export const addDays = (day: string, count: number) => text(utc(day).getTime() + count * DAY);
export const mondayOf = (day: string) => addDays(day, -((utc(day).getUTCDay() + 6) % 7));
export const firstOfMonth = (day: string) => `${day.slice(0, 7)}-01`;
export const addMonths = (day: string, count: number) => {
    const d = utc(firstOfMonth(day));
    return text(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + count, 1));
};
export const daysFrom = (day: string, count: number) => Array.from({ length: count }, (_, i) => addDays(day, i));
/** The whole weeks that hold the month. */
export const monthGrid = (day: string) => {
    const first = mondayOf(firstOfMonth(day));
    const last = addDays(mondayOf(addDays(addMonths(day, 1), -1)), 7);
    return { from: first, days: Math.round((utc(last).getTime() - utc(first).getTime()) / DAY) };
};

export const dayLabel = (day: string, options: Intl.DateTimeFormatOptions) => utc(day).toLocaleDateString(currentLocale(), { ...options, timeZone: 'UTC' });
/** "05/01" */
export const shortDay = (day: string) => `${day.slice(8)}/${day.slice(5, 7)}`;
/** "09:30" */
export const clock = (minutes: number) => `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

const lengthOf = (round: InterviewRound) => round.duration_minutes || 60;
export const timeRange = (round: InterviewRound) => {
    const start = minutesOf(round.scheduled_time);
    return `${clock(start)} - ${clock(start + lengthOf(round))}`;
};

/** Ids of the scheduled rounds at the same time as another one of the same person. */
export function overlapping(rounds: InterviewRound[]): Set<string> {
    const open = rounds.filter(r => r.status === 'scheduled').map(r => {
        const start = new Date(r.scheduled_time).getTime();
        return { ...r, start, end: start + lengthOf(r) * 60_000 };
    });
    const found = new Set<string>();
    open.forEach((a, i) => open.slice(i + 1).forEach(b => {
        const samePerson = a.application_id === b.application_id || a.interviewers.some(x => b.interviewers.includes(x));
        if (samePerson && a.start < b.end && b.start < a.end) { found.add(a.id); found.add(b.id); }
    }));
    return found;
}

export interface Placed { round: InterviewRound; start: number; end: number; lane: number; lanes: number }

/** Rounds of one day side by side when their times cross. A group of rounds that touch shares the same number of lanes. */
export function placeDay(rounds: InterviewRound[]): Placed[] {
    const rows = rounds.map(round => {
        const start = minutesOf(round.scheduled_time);
        return { round, start, end: Math.min(start + lengthOf(round), 24 * 60), lane: 0, lanes: 1 };
    }).sort((a, b) => a.start - b.start || b.end - a.end);
    let group: Placed[] = [];
    let ends: number[] = []; // when each lane of the group is free again
    const close = () => { group.forEach(p => { p.lanes = ends.length; }); group = []; ends = []; };
    for (const row of rows) {
        if (ends.length && row.start >= Math.max(...ends)) close();
        const free = ends.findIndex(end => end <= row.start);
        row.lane = free < 0 ? ends.length : free;
        ends[row.lane] = row.end;
        group.push(row);
    }
    close();
    return rows;
}

/** Hours to show: the working day, longer when a round falls outside it. */
export function hoursOf(rounds: InterviewRound[], from = 8, to = 18): [number, number] {
    for (const r of rounds) {
        const start = minutesOf(r.scheduled_time);
        from = Math.min(from, Math.floor(start / 60));
        to = Math.max(to, Math.min(24, Math.ceil((start + lengthOf(r)) / 60)));
    }
    return [from, to];
}
