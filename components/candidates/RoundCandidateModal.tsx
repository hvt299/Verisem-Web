'use client';

import { useEffect, useState } from 'react';
import { ExternalLink, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Dialog, { btnSmall } from '@/components/ui/Dialog';
import { interviewService, RoundCandidate } from '@/features/interview/interview.service';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';

/** What an interviewer reads before a round: CV, letter, skills, job. No contact details. */
export default function RoundCandidateModal({ roundId, name, onClose }: { roundId: string; name: string; onClose: () => void }) {
    const { t } = useTranslation();
    const [data, setData] = useState<RoundCandidate | null>(null);

    useEffect(() => {
        interviewService.candidate(roundId).then(setData).catch(e => {
            toast.error(apiError(e, t('contact.interview.load_error')));
            onClose();
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [roundId]);

    const list = (items: string[]) => items.length ? items.join(', ') : t('contact.compare.none');

    return (
        <Dialog title={name} subtitle={data?.job.title} onClose={onClose}>
            {!data ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary-600 dark:text-primary-400" /></div> : (
                <dl className="space-y-4 text-sm">
                    <div className="flex flex-wrap gap-2">
                        {data.cv.file_url && <a href={data.cv.file_url} target="_blank" rel="noreferrer" className={btnSmall}><ExternalLink className="h-3.5 w-3.5" /> {t('contact.interview.open_cv')}</a>}
                        {data.cover_letter?.file_url && <a href={data.cover_letter.file_url} target="_blank" rel="noreferrer" className={btnSmall}><ExternalLink className="h-3.5 w-3.5" /> {t('contact.interview.open_letter')}</a>}
                    </div>
                    <div><dt className="text-text-muted">{t('contact.interview.experience')}</dt><dd>{t('contact.compare.years', { count: data.years_of_experience || 0 })}{data.education_level ? ` · ${data.education_level}` : ''}</dd></div>
                    <div><dt className="text-text-muted">{t('contact.interview.matched')}</dt><dd>{list(data.matched_skills)}</dd></div>
                    <div><dt className="text-text-muted">{t('contact.interview.missing')}</dt><dd>{list(data.missing_skills)}</dd></div>
                </dl>
            )}
        </Dialog>
    );
}
