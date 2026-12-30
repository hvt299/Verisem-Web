'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, EyeOff, Minus } from 'lucide-react';
import { useTranslation } from '@/store/useLanguageStore';
import Reveal from '@/components/ui/Reveal';
import { cn } from '@/utils/utils';

const panel = 'rounded-2xl border border-border bg-surface p-5 shadow-md sm:p-6';

/** Four criteria, each with the CV line behind it. */
function ScoringDemo() {
    const { t } = useTranslation();
    const rows = [
        { label: t('landing.features.scoring_skills'), score: 88, quote: t('landing.demo.quote_skills') },
        { label: t('landing.features.scoring_experience'), score: 84, quote: t('landing.demo.quote_experience') },
        { label: t('landing.features.scoring_education'), score: 90, quote: t('landing.demo.quote_education') },
        { label: t('landing.features.scoring_semantics'), score: 71, quote: null },
    ];
    return (
        <div className={panel}>
            <ul className="divide-y divide-border">
                {rows.map((row, i) => (
                    <li key={row.label} className="py-3.5 first:pt-0 last:pb-0">
                        <div className="flex items-center gap-4 text-sm">
                            <span className="w-28 shrink-0 font-medium text-text">{row.label}</span>
                            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-sunken">
                                <motion.span className="block h-full origin-left rounded-full bg-primary-600 dark:bg-primary-400" style={{ width: `${row.score}%` }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.1 + i * 0.12, duration: 0.6 }} />
                            </span>
                            <span className="w-8 text-right font-semibold tabular-nums text-text">{row.score}</span>
                        </div>
                        {row.quote && <p className="mt-2 text-[13px] leading-6 sm:pl-32"><span className="vs-mark vs-mark-draw" style={{ '--mark-delay': `${0.3 + i * 0.12}s` } as React.CSSProperties}>{row.quote}</span></p>}
                    </li>
                ))}
            </ul>
        </div>
    );
}

/** Text that a reader cannot see but a machine can. */
function HiddenTextDemo() {
    const { t } = useTranslation();
    return (
        <div className={panel}>
            <p className="text-sm font-semibold text-text">{t('landing.preview.sec_experience')}</p>
            <p className="mt-2 text-[13px] leading-6 text-text-muted">{t('landing.demo.normal_line')}</p>
            <motion.p
                className="mt-3 rounded-md border border-dashed border-error-300 px-3 py-2 text-[13px] leading-6 text-error-700 dark:border-error-700 dark:text-error-300"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.6 }}
            >
                excel excel excel misa misa kế toán trưởng excel misa
            </motion.p>
            <div className="mt-4 flex items-start gap-3 rounded-xl bg-error-50 p-4 dark:bg-error-900/30">
                <EyeOff className="mt-0.5 h-4 w-4 shrink-0 text-error-600 dark:text-error-300" />
                <div>
                    <p className="text-sm font-semibold text-error-700 dark:text-error-200">{t('landing.demo.hidden_title')}</p>
                    <p className="mt-1 text-[13px] leading-5 text-text-muted">{t('landing.demo.hidden_desc')}</p>
                </div>
            </div>
        </div>
    );
}

/** A file turned into fields. */
function ParsingDemo() {
    const { t } = useTranslation();
    const fields = [
        [t('landing.demo.field_position'), t('landing.preview.role')],
        [t('landing.features.parsing_experience'), t('landing.demo.value_experience')],
        [t('landing.features.parsing_education'), t('landing.demo.quote_education')],
        [t('landing.features.parsing_skills'), 'MISA, Excel, SAP'],
    ];
    return (
        <div className={panel}>
            <p className="flex items-center justify-between gap-3 text-sm">
                <span className="truncate font-semibold text-text">CV_Tran-Minh-Anh.pdf</span>
                <span className="shrink-0 text-xs text-text-subtle">PDF, DOCX</span>
            </p>
            <dl className="mt-4 divide-y divide-border border-t border-border">
                {fields.map(([label, value], i) => (
                    <motion.div key={label} className="grid grid-cols-[7rem_1fr] gap-4 py-3 text-sm" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.14, duration: 0.35 }}>
                        <dt className="text-text-muted">{label}</dt>
                        <dd className="font-medium text-text">{value}</dd>
                    </motion.div>
                ))}
            </dl>
        </div>
    );
}

/** Who can open the CV. */
function PrivacyDemo() {
    const { t } = useTranslation();
    const rows = [
        { who: t('landing.demo.who_you'), can: true, note: t('landing.demo.note_you') },
        { who: t('landing.demo.who_applied'), can: true, note: t('landing.demo.note_applied') },
        { who: t('landing.demo.who_search'), can: null, note: t('landing.demo.note_search') },
        { who: t('landing.demo.who_others'), can: false, note: t('landing.demo.note_others') },
    ];
    return (
        <div className={panel}>
            <ul className="divide-y divide-border">
                {rows.map((row, i) => (
                    <motion.li key={row.who} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.12, duration: 0.3 }}>
                        <span className={cn('mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full', row.can ? 'bg-success-100 text-success-700 dark:bg-success-900 dark:text-success-200' : 'bg-surface-sunken text-text-muted')}>
                            {row.can ? <Check className="h-3 w-3" strokeWidth={3} /> : <Minus className="h-3 w-3" strokeWidth={3} />}
                        </span>
                        <div className="text-sm">
                            <p className="font-medium text-text">{row.who}</p>
                            <p className="mt-0.5 text-[13px] text-text-muted">{row.note}</p>
                        </div>
                    </motion.li>
                ))}
            </ul>
        </div>
    );
}

export const FEATURE_DEMOS = { ai: ScoringDemo, anti: HiddenTextDemo, parsing: ParsingDemo, security: PrivacyDemo };

export default function FeaturesSection() {
    const { t } = useTranslation();
    const [active, setActive] = useState<keyof typeof FEATURE_DEMOS>('ai');
    const Demo = FEATURE_DEMOS[active];

    return (
        <section id="features" className="scroll-mt-20 border-y border-border bg-surface py-16 lg:py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <Reveal>
                    <h2 className="max-w-2xl text-2xl font-bold tracking-tight text-text sm:text-3xl lg:text-4xl">{t('landing.features.heading')}</h2>
                    <p className="mt-3 max-w-2xl text-base leading-relaxed text-text-muted">{t('landing.features.subtitle')}</p>
                </Reveal>

                <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
                    <div role="tablist" aria-label={t('landing.features.heading')} className="relative flex flex-col">
                        {(Object.keys(FEATURE_DEMOS) as (keyof typeof FEATURE_DEMOS)[]).map((id) => {
                            const isActive = id === active;
                            return (
                                <button key={id} type="button" role="tab" id={`feature-tab-${id}`} aria-selected={isActive} aria-controls="feature-panel" onClick={() => setActive(id)} className="group relative border-l-2 border-border py-4 pl-5 text-left">
                                    {isActive && <motion.span layoutId="feature-line" className="absolute -left-0.5 inset-y-0 w-0.5 bg-primary-600 dark:bg-primary-400" transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }} />}
                                    <span className={cn('block text-base font-semibold transition-colors sm:text-lg', isActive ? 'text-text' : 'text-text-muted group-hover:text-text')}>{t(`landing.features.${id}_title`)}</span>
                                    <AnimatePresence initial={false}>
                                        {isActive && (
                                            <motion.span className="block overflow-hidden text-sm leading-relaxed text-text-muted" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                                                <span className="block pt-2">{t(`landing.features.${id}_desc`)}</span>
                                            </motion.span>
                                        )}
                                    </AnimatePresence>
                                </button>
                            );
                        })}
                    </div>

                    <div role="tabpanel" id="feature-panel" aria-labelledby={`feature-tab-${active}`} className="lg:min-h-96">
                        <motion.div key={active} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                            <Demo />
                            <p className="mt-3 text-xs text-text-subtle">{t('landing.preview.caption')}</p>
                        </motion.div>
                    </div>
                </div>
            </div>
        </section>
    );
}
