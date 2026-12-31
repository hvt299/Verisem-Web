'use client';

import { motion } from 'framer-motion';
import { Check, Minus } from 'lucide-react';
import { useTranslation } from '@/store/useLanguageStore';
import Counter from '@/components/ui/Counter';

const START = 0.5;   // seconds before the first line is marked
const STEP = 0.7;    // seconds between two lines

/**
 * What the product does, shown instead of described: a CV on the left, the job's requirements on the
 * right. Each CV line is highlighted as its requirement is ticked, then the score runs up.
 * Sample content, labelled as an example.
 */
export default function EvidencePreview() {
    const { t } = useTranslation();
    const met = [1, 2, 3].map((n) => ({ line: t(`landing.preview.line${n}`), need: t(`landing.preview.need${n}`) }));
    const end = START + STEP * (met.length + 1);

    return (
        <figure className="relative">
            <div className="grid gap-3 sm:grid-cols-[1.12fr_1fr] sm:gap-0">
                {/* CV */}
                <div className="rounded-2xl border border-border bg-surface p-5 shadow-md sm:mb-14 sm:pr-14">
                    <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700 dark:bg-primary-900 dark:text-primary-200">MA</span>
                        <div>
                            <p className="text-sm font-semibold text-text">{t('landing.preview.name')}</p>
                            <p className="text-xs text-text-muted">{t('landing.preview.role')}</p>
                        </div>
                    </div>

                    <p className="mt-5 text-xs font-semibold text-text">{t('landing.preview.sec_experience')}</p>
                    <p className="mt-2 text-[13px] leading-6 text-text-muted">
                        <span className="vs-mark vs-mark-draw" style={{ '--mark-delay': `${START}s` } as React.CSSProperties}>{met[0].line}</span>{' '}
                        {t('landing.preview.filler1')}
                    </p>
                    <p className="mt-2 text-[13px] leading-6 text-text-muted">
                        {t('landing.preview.filler2')}{' '}
                        <span className="vs-mark vs-mark-draw" style={{ '--mark-delay': `${START + STEP}s` } as React.CSSProperties}>{met[1].line}</span>
                    </p>
                    <p className="mt-4 text-xs font-semibold text-text">{t('landing.preview.sec_education')}</p>
                    <p className="mt-2 text-[13px] leading-6 text-text-muted">
                        <span className="vs-mark vs-mark-draw" style={{ '--mark-delay': `${START + STEP * 2}s` } as React.CSSProperties}>{met[2].line}</span>
                    </p>
                </div>

                {/* Requirements */}
                <div className="z-10 self-end rounded-2xl border border-border bg-surface p-5 shadow-lg sm:-ml-10 sm:mt-20">
                    <div className="flex items-end justify-between gap-3">
                        <p className="text-sm font-semibold text-text">{t('landing.preview.fit')}</p>
                        <p className="font-bold leading-none text-primary-600 dark:text-primary-400">
                            <Counter value={82} delay={end} className="text-3xl" />
                            <span className="text-sm font-medium text-text-subtle">/100</span>
                        </p>
                    </div>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-sunken">
                        <motion.div className="h-full origin-left rounded-full bg-primary-600 dark:bg-primary-400" style={{ width: '82%' }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: end, duration: 1, ease: [0.2, 0.7, 0.2, 1] }} />
                    </div>

                    <ul className="mt-4 space-y-3">
                        {met.map((item, i) => (
                            <li key={item.need} className="flex items-start gap-2.5 text-[13px] leading-5 text-text">
                                <span className="relative mt-0.5 h-4 w-4 shrink-0 rounded-full border border-border-hover">
                                    <motion.span
                                        className="absolute -inset-px flex items-center justify-center rounded-full bg-success-600 text-white"
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ delay: START + STEP * i + 0.35, duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
                                    >
                                        <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                                    </motion.span>
                                </span>
                                {item.need}
                            </li>
                        ))}
                        <motion.li
                            className="flex items-start gap-2.5 text-[13px] leading-5"
                            initial={{ opacity: 0.35 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: START + STEP * met.length }}
                        >
                            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-warning-100 text-warning-700 dark:bg-warning-900 dark:text-warning-200"><Minus className="h-2.5 w-2.5" strokeWidth={3.5} /></span>
                            <span className="text-text">{t('landing.preview.need4')}<span className="block text-xs text-warning-700 dark:text-warning-300">{t('landing.preview.missing')}</span></span>
                        </motion.li>
                    </ul>
                </div>
            </div>
            <figcaption className="mt-3 text-xs text-text-subtle sm:absolute sm:bottom-3 sm:left-1 sm:mt-0">{t('landing.preview.caption')}</figcaption>
        </figure>
    );
}
