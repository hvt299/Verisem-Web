import Link from 'next/link';
import { Check } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';

interface ProfileHealthCardProps {
    profile: any;
}

/** What the applicant can do next: fill the gaps in the profile, or look for a job when it is complete. */
export default function ProfileHealthCard({ profile }: ProfileHealthCardProps) {
    const { t } = useTranslation();
    const steps = [
        { key: 'account', done: true },
        { key: 'phone', done: !!profile?.phone },
        { key: 'headline', done: !!profile?.headline },
        { key: 'bio', done: !!profile?.bio },
        { key: 'links', done: !!(profile?.github || profile?.linkedin || profile?.current_location?.province_name) },
    ];
    const score = steps.filter(s => s.done).length * 20;
    const isComplete = score >= 100;

    return (
        <section className="grid overflow-hidden rounded-xl border border-border bg-surface md:grid-cols-[1fr_260px] lg:grid-cols-[1fr_340px]">
            <div className="p-6 lg:p-8">
                <h2 className="text-lg font-semibold text-text">{isComplete ? t('applicant.overview.health.complete') : t('applicant.overview.health.incomplete')}</h2>
                <div className="mt-4 flex items-center gap-4">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-sunken" role="progressbar" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100} aria-label={t('applicant.overview.health.completeness')}>
                        <div className={`animate-grow h-full rounded-full ${isComplete ? 'bg-success-600' : 'bg-primary-600 dark:bg-primary-400'}`} style={{ width: `${score}%` }} />
                    </div>
                    <span className="text-sm font-semibold tabular-nums text-text">{score}%</span>
                </div>

                <ul className="mt-5 grid gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2">
                    {steps.map(s => (
                        <li key={s.key} className={`flex items-center gap-2.5 ${s.done ? 'text-text-muted' : 'text-text'}`}>
                            <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${s.done ? 'border-success-600 bg-success-600 text-white' : 'border-border-hover'}`}>
                                {s.done && <Check className="h-3 w-3" strokeWidth={3} />}
                            </span>
                            {t(`applicant.overview.health.steps.${s.key}`)}
                        </li>
                    ))}
                </ul>

                <Link href={isComplete ? ROUTES.PUBLIC_JOBS : ROUTES.APPLICANT_PROFILE} className="mt-6 inline-flex h-10 items-center rounded-lg bg-button-primary-bg px-4 text-sm font-semibold text-white transition-colors hover:bg-button-primary-hover">
                    {isComplete ? t('applicant.overview.recent.explore') : t('applicant.overview.health.update_now')}
                </Link>
            </div>
            <img src="/images/applicant.jpg" alt="" className="hidden h-full max-h-80 w-full object-cover md:block" />
        </section>
    );
}
