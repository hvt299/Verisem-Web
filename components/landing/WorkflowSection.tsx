'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';
import Reveal from '@/components/ui/Reveal';

/** The two audiences side by side in content, one after the other on the page: applicants, then recruiters. */
export default function WorkflowSection() {
    const { t } = useTranslation();

    return (
        <section id="workflow" className="scroll-mt-20 py-16 lg:py-20">
            <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8 lg:space-y-24">
                {/* Applicants */}
                <div className="grid items-center gap-8 md:grid-cols-2 lg:gap-16">
                    <Reveal className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                        <Image src="/images/applicant.jpg" alt={t('landing.audience.applicant_alt')} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
                    </Reveal>
                    <Reveal delay={0.08}>
                        <h2 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">{t('landing.audience.applicant_title')}</h2>
                        <p className="mt-3 text-base leading-relaxed text-text-muted">{t('landing.audience.applicant_desc')}</p>
                        <ul className="mt-6 space-y-3.5">
                            {[1, 2, 3].map((n) => (
                                <li key={n} className="flex items-start gap-3 text-[15px] leading-relaxed text-text">
                                    <Check className="mt-1 h-4 w-4 shrink-0 text-primary-600 dark:text-primary-400" strokeWidth={2.5} />
                                    {t(`landing.audience.applicant_point${n}`)}
                                </li>
                            ))}
                        </ul>
                        <Link href={ROUTES.PUBLIC_JOBS} className="mt-7 inline-flex items-center rounded-xl bg-button-primary-bg px-5 py-3 text-sm font-semibold text-button-primary-text transition-colors hover:bg-button-primary-hover">{t('landing.hero.cta_applicant')}</Link>
                    </Reveal>
                </div>

                {/* Recruiters */}
                <div id="recruiters" className="grid scroll-mt-28 items-center gap-8 md:grid-cols-2 lg:gap-16">
                    <Reveal delay={0.08} className="md:order-1">
                        <h2 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">{t('landing.audience.recruiter_title')}</h2>
                        <ol className="mt-6">
                            {[1, 2, 3].map((n) => (
                                <li key={n} className="relative flex gap-4 pb-6 last:pb-0">
                                    {n < 3 && <span className="absolute left-3.5 top-8 h-[calc(100%-2rem)] w-px bg-border-hover" />}
                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border-hover text-sm font-semibold tabular-nums text-text">{n}</span>
                                    <div>
                                        <h3 className="text-base font-semibold leading-7 text-text">{t(`landing.workflow.step${n}_title`)}</h3>
                                        <p className="mt-0.5 text-[15px] leading-relaxed text-text-muted">{t(`landing.workflow.step${n}_desc`)}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                        <Link href={ROUTES.REGISTER} className="mt-7 inline-flex items-center rounded-xl border border-border-hover bg-surface px-5 py-3 text-sm font-semibold text-text transition-colors hover:border-text-subtle">{t('landing.cta.employer_btn')}</Link>
                    </Reveal>
                    <Reveal className="relative aspect-[4/3] overflow-hidden rounded-2xl md:order-2">
                        <Image src="/images/interview.jpg" alt={t('landing.audience.recruiter_alt')} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
                    </Reveal>
                </div>
            </div>
        </section>
    );
}
