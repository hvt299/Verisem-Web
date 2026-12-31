'use client';

import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import Link from 'next/link';

import PublicHeader from '@/components/layout/PublicHeader';
import PageHero from '@/components/layout/PageHero';
import Reveal from '@/components/ui/Reveal';
import { FEATURE_DEMOS } from '@/components/landing/FeaturesSection';
import { cn } from '@/utils/utils';
import PublicFooter from '@/components/layout/PublicFooter';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { ROUTES } from '@/constants/routes';

/** The four functions that can be shown as a picture of the product. */
const SHOWN: { id: keyof typeof FEATURE_DEMOS; module: string | null }[] = [
    { id: 'parsing', module: 'm1' },
    { id: 'ai', module: 'm2' },
    { id: 'anti', module: null },
    { id: 'security', module: 'm5' },
];

/** Mounts its content when it scrolls into view, so each demo plays while it is being looked at. */
function InView({ children }: { children: React.ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);
    const seen = useInView(ref, { once: true, margin: '-80px' });
    return <div ref={ref} className="min-h-64">{seen && children}</div>;
}

export default function FeaturesPage() {
    const { isAuthenticated, user } = useAuthStore();
    const { t } = useTranslation();
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div className="font-sans min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col transition-colors duration-300">
            <PublicHeader isScrolled={isScrolled} isAuthenticated={isAuthenticated} user={user} />

            {/* Khối Hero Banner Tích hợp Background Image & Glows */}
            <PageHero
                title={`${t('public_pages.features.hero.title_prefix')} ${t('public_pages.features.hero.title_highlight')}`}
                description={t('public_pages.features.hero.desc', undefined, 'Khám phá lõi công nghệ NLP và thuật toán so khớp thực tế của Verisem. Đơn giản hóa tuyển dụng, gia tăng độ chính xác và kết nối đúng người với đúng việc.')}
            />

            <main className="flex-1">
                <div className="mx-auto w-full max-w-7xl space-y-16 px-4 py-16 sm:px-6 lg:space-y-24 lg:px-8 lg:py-20">
                    {SHOWN.map(({ id, module }, i) => {
                        const Demo = FEATURE_DEMOS[id];
                        return (
                            <section key={id} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
                                <Reveal className={cn(i % 2 === 1 && 'lg:order-2')}>
                                    <h2 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">{t(module ? `public_pages.features.modules.${module}_title` : 'landing.features.anti_title')}</h2>
                                    <p className="mt-4 text-base leading-relaxed text-text-muted">{t(module ? `public_pages.features.modules.${module}_desc` : 'landing.features.anti_desc')}</p>
                                    {module && <p className="mt-4 text-sm font-semibold text-text">{t(`public_pages.features.modules.${module}_highlight`)}</p>}
                                </Reveal>
                                <InView><Demo /></InView>
                            </section>
                        );
                    })}
                    <p className="text-xs text-text-subtle">{t('landing.preview.caption')}</p>
                </div>

                <div className="border-y border-border bg-surface">
                    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 lg:gap-14 lg:px-8">
                        {['m3', 'm4', 'm6'].map((module) => (
                            <section key={module}>
                                <h2 className="text-xl font-bold tracking-tight text-text">{t(`public_pages.features.modules.${module}_title`)}</h2>
                                <p className="mt-3 text-[15px] leading-relaxed text-text-muted">{t(`public_pages.features.modules.${module}_desc`)}</p>
                                <p className="mt-3 text-sm font-semibold text-text">{t(`public_pages.features.modules.${module}_highlight`)}</p>
                            </section>
                        ))}
                    </div>
                </div>

                <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
                    <h2 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">{t('public_pages.features.cta.title')}</h2>
                    <p className="mt-3 max-w-xl text-base leading-relaxed text-text-muted">{t('public_pages.features.cta.desc')}</p>
                    <div className="mt-7 flex flex-wrap items-center gap-3">
                        <Link href={ROUTES.REGISTER} className="inline-flex items-center rounded-xl bg-button-primary-bg px-5 py-3 text-sm font-semibold text-button-primary-text transition-colors hover:bg-button-primary-hover">{t('public_pages.features.cta.btn_register')}</Link>
                        <Link href={ROUTES.PRICING} className="inline-flex items-center rounded-xl border border-border-hover bg-surface px-5 py-3 text-sm font-semibold text-text transition-colors hover:border-text-subtle">{t('public_pages.features.cta.btn_pricing')}</Link>
                    </div>
                </section>
            </main>

            <PublicFooter />
        </div>
    );
}