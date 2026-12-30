'use client';

import { ScreeningAnswer } from '@/types';
import { useTranslation } from '@/store/useLanguageStore';

/** The applicant's answers to the questions of the job, as HR reads them next to the CV. */
export default function ScreeningAnswers({ answers }: { answers?: ScreeningAnswer[] | null }) {
    const { t } = useTranslation();
    if (!answers?.length) return null;
    return (
        <section className="rounded-lg border border-border bg-surface p-4 text-sm text-text">
            <h4 className="font-semibold">{t('contact.questions.answers')}</h4>
            <dl className="mt-2 space-y-2">
                {answers.map(a => (
                    <div key={a.question}>
                        <dt className="text-text-muted">{a.question}</dt>
                        <dd className="whitespace-pre-wrap font-medium">{a.kind === 'yes_no' ? t(`contact.questions.${a.answer}`) : a.answer}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}
