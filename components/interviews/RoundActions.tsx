'use client';

import Link from 'next/link';
import { CalendarPlus, ExternalLink } from 'lucide-react';
import { btnSmall } from '@/components/ui/Dialog';
import { ROUTES } from '@/constants/routes';
import type { InterviewRound } from '@/features/interview/interview.service';
import { useTranslation } from '@/store/useLanguageStore';
import { downloadFile } from '@/utils/download';

/** What HR can do with a round: the same buttons in the list and in the details. */
export default function RoundActions({ round: r, canOpenJob, onRead, onScore }: {
    round: InterviewRound;
    /** The job is one this person manages. */
    canOpenJob: boolean;
    onRead: () => void;
    onScore: () => void;
}) {
    const { t } = useTranslation();
    const isScheduled = r.status === 'scheduled';
    return (
        <>
            <button type="button" onClick={onRead} className={btnSmall}>{t('contact.schedule.view')}</button>
            {(isScheduled || r.status === 'completed') && <button type="button" onClick={onScore} className={btnSmall}>{t('contact.schedule.scorecard')} {r.feedback_by?.length || 0}/{r.interviewers.length}</button>}
            {isScheduled && (
                <button type="button" onClick={() => downloadFile({ url: `/interviews/${r.id}/calendar.ics` }, t('contact.download.error'))} className={btnSmall}><CalendarPlus className="h-3.5 w-3.5" /> {t('contact.schedule.calendar')}</button>
            )}
            {isScheduled && r.meeting_url && /^https?:\/\//i.test(r.meeting_url) && (
                <a href={r.meeting_url} target="_blank" rel="noopener noreferrer" className={btnSmall}><ExternalLink className="h-3.5 w-3.5" /> {t('contact.schedule.join')}</a>
            )}
            {canOpenJob && <Link href={`${ROUTES.HR_JOB_DETAIL(r.job_id)}?rounds=${r.application_id}`} className={btnSmall}>{t('contact.schedule.open_job')}</Link>}
        </>
    );
}
