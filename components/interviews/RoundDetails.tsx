'use client';

import type { ReactNode } from 'react';
import { CandidateAnswer } from '@/components/candidates/CandidateAnswer';
import Dialog from '@/components/ui/Dialog';
import type { InterviewRound } from '@/features/interview/interview.service';
import { dayLabel, dayOf, timeRange } from '@/features/interview/schedule';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';
import { ROUND_LOOK, RoundIcons } from './roundStatus';

/** One round opened from the week or the month. */
export default function RoundDetails({ round, clashes, onClose, children }: { round: InterviewRound; clashes: Set<string>; onClose: () => void; children: ReactNode }) {
    const { t } = useTranslation();
    const line = (key: string, value: ReactNode) => <div><dt className="text-text-muted">{t(`contact.schedule.${key}`)}</dt><dd className="mt-0.5 wrap-break-word">{value}</dd></div>;
    const none = new Set<string>();
    return (
        <Dialog title={round.candidate_name || ''} subtitle={[round.round_name, round.job_title].filter(Boolean).join(' · ')} onClose={onClose}>
            <dl className="space-y-4 text-sm">
                {line('when', <span className="font-semibold tabular-nums">{timeRange(round)}, <span className="inline-block first-letter:uppercase">{dayLabel(dayOf(round.scheduled_time), { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}</span></span>)}
                {line('status', (
                    <span className={cn('pointer-events-none inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold', ROUND_LOOK[round.status].className)}>
                        <RoundIcons round={{ ...round, candidate_response: null }} clashes={none} /> {t(`contact.status.${round.status}`)}
                    </span>
                ))}
                {clashes.has(round.id) && <div className="flex items-center gap-1.5 font-semibold"><RoundIcons round={{ ...round, status: 'scheduled' }} clashes={clashes} /> {t('contact.schedule.overlap')}</div>}
                {round.status === 'cancelled' && round.cancel_reason && line('cancel_reason', t(`contact.interview.cancel_codes.${round.cancel_reason}`, undefined, round.cancel_reason))}
                {line('panel', (round.interviewer_names || []).join(', ') || '-')}
                {round.location && line('place', round.location)}
                {round.status === 'scheduled' && line('answer', <CandidateAnswer response={round.candidate_response} />)}
            </dl>
            <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">{children}</div>
        </Dialog>
    );
}
