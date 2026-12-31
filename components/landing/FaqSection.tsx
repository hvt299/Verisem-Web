'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';

export default function FaqSection() {
    const { t } = useTranslation();
    const [open, setOpen] = useState<number | null>(1);

    return (
        <section id="faq" className="scroll-mt-20 py-16 lg:py-20">
            <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:px-8 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">{t('landing.faq.title')}</h2>
                    <p className="mt-3 max-w-sm text-base leading-relaxed text-text-muted">{t('landing.faq.hint')}</p>
                    <Link href={ROUTES.SUPPORT} className="mt-4 inline-block text-sm font-semibold text-primary-600 underline-offset-4 hover:underline dark:text-primary-400">{t('common.nav.support')}</Link>
                </div>

                <div className="divide-y divide-border border-y border-border">
                    {[1, 2, 3].map((n) => {
                        const isOpen = open === n;
                        return (
                            <div key={n}>
                                <h3>
                                    <button type="button" onClick={() => setOpen(isOpen ? null : n)} aria-expanded={isOpen} aria-controls={`faq-${n}`} className="flex w-full items-center justify-between gap-6 py-5 text-left text-base font-semibold text-text transition-colors hover:text-primary-600 dark:hover:text-primary-400">
                                        {t(`landing.faq.q${n}`)}
                                        <Plus className={cn('h-5 w-5 shrink-0 text-text-subtle transition-transform duration-200', isOpen && 'rotate-45')} />
                                    </button>
                                </h3>
                                <AnimatePresence initial={false}>
                                    {isOpen && (
                                        <motion.div id={`faq-${n}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }} className="overflow-hidden">
                                            <p className="max-w-2xl pb-6 text-[15px] leading-relaxed text-text-muted">{t(`landing.faq.a${n}`)}</p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
