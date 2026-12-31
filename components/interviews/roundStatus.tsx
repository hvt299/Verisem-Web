'use client';

import { AlertTriangle, Ban, CheckCircle2, MessageCircleQuestion, UserX, type LucideIcon } from 'lucide-react';
import type { InterviewRound, InterviewRoundStatus } from '@/features/interview/interview.service';
import { timeRange } from '@/features/interview/schedule';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';

/** Colour and icon of a round in the calendar. Red is not used: a cancelled round is not an error. */
export const ROUND_LOOK: Record<InterviewRoundStatus, { icon?: LucideIcon; className: string }> = {
    scheduled: { className: 'border-primary-300 bg-primary-50 text-primary-900 hover:border-primary-500 dark:border-primary-700 dark:bg-primary-500/15 dark:text-primary-100 dark:hover:border-primary-400' },
    completed: { icon: CheckCircle2, className: 'border-border bg-surface-sunken text-text hover:border-border-hover' },
    cancelled: { icon: Ban, className: 'border-dashed border-border-hover bg-surface text-text-muted hover:border-text-muted' },
    no_show: { icon: UserX, className: 'border-transparent bg-badge-warning-bg text-badge-warning-text hover:border-warning-500 dark:bg-warning-500/15 dark:text-warning-300' },
};

/** Something HR has to look at: a double booking, or a candidate who cannot come as planned. */
export function alertOf(round: InterviewRound, clashes: Set<string>): { icon: LucideIcon; key: string } | null {
    if (clashes.has(round.id)) return { icon: AlertTriangle, key: 'contact.schedule.overlap' };
    const answer = round.status === 'scheduled' ? round.candidate_response?.status : undefined;
    if (answer === 'reschedule_requested' || answer === 'declined') return { icon: MessageCircleQuestion, key: `contact.interview.answer_${answer}` };
    return null;
}

/** The whole round in one sentence, for screen readers and the tooltip. */
export function useRoundLabel() {
    const { t } = useTranslation();
    return (round: InterviewRound, clashes: Set<string>) => {
        const alert = alertOf(round, clashes);
        return [timeRange(round), round.candidate_name, round.round_name, round.job_title, t(`contact.status.${round.status}`), alert && t(alert.key)].filter(Boolean).join(', ');
    };
}

export function RoundIcons({ round, clashes, className }: { round: InterviewRound; clashes: Set<string>; className?: string }) {
    const Status = ROUND_LOOK[round.status].icon;
    const Alert = alertOf(round, clashes)?.icon;
    if (!Status && !Alert) return null;
    return (
        <span className={cn('flex shrink-0 items-center gap-0.5', className)} aria-hidden="true">
            {Alert && <Alert className="h-3.5 w-3.5 text-warning-700 dark:text-warning-400" />}
            {Status && <Status className="h-3.5 w-3.5" />}
        </span>
    );
}

/** What the colours and icons mean. */
export function RoundLegend() {
    const { t } = useTranslation();
    const extra = [{ icon: AlertTriangle, key: 'contact.schedule.overlap' }, { icon: MessageCircleQuestion, key: 'contact.schedule.wants_change' }];
    return (
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-text-muted">
            {(Object.keys(ROUND_LOOK) as InterviewRoundStatus[]).map(status => {
                const { icon: Icon, className } = ROUND_LOOK[status];
                return (
                    <li key={status} className="flex items-center gap-1.5">
                        <span className={cn('pointer-events-none flex h-5 w-5 items-center justify-center rounded border', className)}>{Icon && <Icon className="h-3 w-3" />}</span>
                        {t(`contact.status.${status}`)}
                    </li>
                );
            })}
            {extra.map(({ icon: Icon, key }) => (
                <li key={key} className="flex items-center gap-1.5"><Icon className="h-3.5 w-3.5 text-warning-700 dark:text-warning-400" /> {t(key)}</li>
            ))}
        </ul>
    );
}
