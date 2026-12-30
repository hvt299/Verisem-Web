'use client';

import type { CandidateResponse } from '@/features/contact/contact.service';
import { useTranslation } from '@/store/useLanguageStore';

const TONE: Record<CandidateResponse['status'], string> = {
    confirmed: 'text-success-600 dark:text-success-400',
    reschedule_requested: 'text-warning-600 dark:text-warning-400',
    declined: 'text-error-600 dark:text-error-400',
};

/** What the candidate answered to an interview round, for HR. */
export function CandidateAnswer({ response }: { response?: CandidateResponse | null }) {
    const { t } = useTranslation();
    if (!response) return <p className="mt-1 text-xs text-text-muted">{t('contact.interview.no_answer')}</p>;
    return (
        <p className="mt-1 text-xs">
            <span className={`font-semibold ${TONE[response.status]}`}>{t(`contact.interview.answer_${response.status}`)}</span>
            {response.note && <span className="text-text">: {response.note}</span>}
        </p>
    );
}
