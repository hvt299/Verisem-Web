'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { interviewService, InterviewConflict, localInputToIso } from '@/features/interview/interview.service';
import { useDebounce } from '@/hooks/useDebounce';
import { useTranslation } from '@/store/useLanguageStore';
import { formatDateTimeShort } from '@/utils/format';

/** Warns that the chosen time overlaps another round. HR may still save it. */
export default function ScheduleConflicts({ start, duration, interviewers, applicationId, excludeId }: {
    start: string;
    duration: number;
    interviewers: string[];
    applicationId?: string;
    excludeId?: string;
}) {
    const { t } = useTranslation();
    const [found, setFound] = useState<InterviewConflict[]>([]);
    const key = useDebounce(JSON.stringify({ start, duration, interviewers, applicationId, excludeId }), 400);

    useEffect(() => {
        const q = JSON.parse(key);
        let cancelled = false;
        const check: Promise<InterviewConflict[]> = q.start && q.interviewers.length && q.duration >= 15 && q.duration <= 480
            ? interviewService.conflicts({
                start: localInputToIso(q.start), duration_minutes: q.duration, interviewers: q.interviewers.join(','),
                application_id: q.applicationId, exclude_id: q.excludeId,
            }).catch(() => [])
            : Promise.resolve([]);
        check.then(rows => { if (!cancelled) setFound(rows); });
        return () => { cancelled = true; };
    }, [key]);

    if (!found.length) return null;
    return (
        <div role="status" className="flex items-start gap-2 rounded-lg border border-warning-500 bg-surface px-3 py-2 text-xs text-text">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning-600 dark:text-warning-400" />
            <div>
                <p className="font-semibold">{t('contact.conflict.title')}</p>
                {found.slice(0, 3).map(c => (
                    <p key={c.id}>
                        {formatDateTimeShort(c.scheduled_time)}, {t('contact.interview.minutes', { count: c.duration_minutes })}: {c.same_candidate
                            ? t('contact.conflict.candidate')
                            : t('contact.conflict.interviewer', { names: c.interviewer_names.join(', '), job: c.job_title || '' })}
                    </p>
                ))}
            </div>
        </div>
    );
}
