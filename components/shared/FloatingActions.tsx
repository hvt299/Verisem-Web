'use client';

import { useEffect, useState } from 'react';
import { ArrowUp, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';

export default function FloatingActions() {
    const { t } = useTranslation();
    const [showScrollTop, setShowScrollTop] = useState(false);

    useEffect(() => {
        const handleScroll = () => setShowScrollTop(window.scrollY > 700);
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const button = 'flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-text-muted shadow-md transition-[color,border-color,opacity,transform] duration-200 hover:border-border-hover hover:text-primary-600 dark:hover:text-primary-400';

    return (
        <div className="fixed bottom-4 right-4 z-40 flex flex-col gap-2 sm:bottom-6 sm:right-6">
            <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                title={t('common.ui.scroll_top')}
                aria-label={t('common.ui.scroll_top')}
                tabIndex={showScrollTop ? 0 : -1}
                className={cn(button, !showScrollTop && 'pointer-events-none translate-y-2 opacity-0')}
            >
                <ArrowUp className="h-5 w-5" />
            </button>
            <Link href="/support" title={t('common.ui.support')} aria-label={t('common.ui.support')} className={button}>
                <MessageCircle className="h-5 w-5" />
            </Link>
        </div>
    );
}
