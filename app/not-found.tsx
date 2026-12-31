'use client';

import Link from 'next/link';
import { ROUTES } from '@/constants/routes';
import AuthLogo from '@/components/ui/AuthLogo';
import { useTranslation } from '@/store/useLanguageStore';

export default function NotFound() {
    const { t } = useTranslation();
    return (
        <div className="relative flex min-h-screen flex-col items-center justify-center bg-background px-6 pb-16 pt-28 text-center">
            <AuthLogo />
            <div className="animate-in fade-in slide-in-from-bottom-3">
                <p className="text-7xl font-bold tracking-tight text-text sm:text-8xl"><span className="vs-mark vs-mark-draw [--mark-delay:300ms]">404</span></p>
                <h1 className="mt-8 text-2xl font-bold tracking-tight text-text sm:text-3xl">{t('common.system.not_found_title')}</h1>
                <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-text-muted">{t('common.system.not_found_desc')}</p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <Link href={ROUTES.HOME} className="inline-flex items-center rounded-xl bg-button-primary-bg px-5 py-3 text-sm font-semibold text-button-primary-text transition-colors hover:bg-button-primary-hover">{t('common.system.back_home')}</Link>
                    <Link href={ROUTES.PUBLIC_JOBS} className="inline-flex items-center rounded-xl border border-border-hover bg-surface px-5 py-3 text-sm font-semibold text-text transition-colors hover:border-text-subtle">{t('common.system.explore_jobs')}</Link>
                </div>
            </div>
        </div>
    );
}
