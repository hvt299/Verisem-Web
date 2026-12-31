'use client';

import { useTranslation } from '@/store/useLanguageStore';
import { formatDayMonth, getDeadlineCountdown, isDeadlineSoon } from '@/utils/format';
import { cn } from '@/utils/utils';

/** Deadline on a job card: the days left once it is near, the date before that. */
export default function DeadlineText({ deadline, ended }: { deadline?: string; /** The job takes no more applications. */ ended?: boolean }) {
    const { t, language } = useTranslation();
    const soon = !ended && isDeadlineSoon(deadline);
    const past = !!deadline && new Date(deadline).getTime() < Date.now();
    const text = !deadline ? t('jobs.card.deadline_unlimited')
        : soon || past ? getDeadlineCountdown(deadline, language)
            : t('jobs.card.deadline_on', { date: formatDayMonth(deadline) });
    return <span className={cn('whitespace-nowrap text-xs', soon ? 'font-semibold text-warning-700 dark:text-warning-400' : 'text-text-muted')}>{text}</span>;
}
