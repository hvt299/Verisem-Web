'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';
import Reveal from '@/components/ui/Reveal';

export default function BottomCTA() {
    const { t } = useTranslation();
    return (
        <section id="cta" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20">
            <Reveal className="grid overflow-hidden rounded-2xl bg-primary-700 md:grid-cols-[1.2fr_1fr]">
                <div className="p-8 sm:p-10 lg:p-14">
                    <h2 className="max-w-lg text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">{t('landing.cta.title')}</h2>
                    <p className="mt-4 max-w-md text-base leading-relaxed text-primary-100">{t('landing.cta.subtitle')}</p>
                    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                        <Link href={ROUTES.REGISTER} className="inline-flex items-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-primary-700 transition-colors hover:bg-primary-50">{t('landing.cta.register_free')}</Link>
                        <Link href={ROUTES.FEATURES} className="text-sm font-semibold text-white underline-offset-4 hover:underline">{t('landing.cta.explore_features')}</Link>
                    </div>
                </div>
                <div className="relative hidden min-h-80 md:block">
                    <Image src="/images/colleagues.jpg" alt={t('landing.cta.photo_alt')} fill sizes="(min-width: 768px) 45vw, 1px" className="object-cover" />
                </div>
            </Reveal>
        </section>
    );
}
