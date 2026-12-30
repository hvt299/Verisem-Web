'use client';

import { type ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import Dialog from '@/components/ui/Dialog';
import { useTranslation } from '@/store/useLanguageStore';
import { getPenaltyReasons, hasRiskWarning } from '@/utils/score';

/** Two or three candidates of a job side by side: the same numbers as on their cards. */
export default function CompareModal({ candidates, onClose }: { candidates: any[]; onClose: () => void }) {
    const { t } = useTranslation();
    const info = (c: any) => c.cv_snapshot?.candidate_info || {};
    const breakdown = (c: any) => c.ai_score?.score_breakdown || {};
    const skills = Array.from(new Set(candidates.flatMap(c => (c.ai_score?.skill_details || []).map((d: any) => d.skill as string))));
    const number = (value?: number) => <span className="tabular-nums">{Math.round(value || 0)}</span>;
    const rows: [string, (c: any) => ReactNode][] = [
        [t('contact.compare.total'), c => <b>{number(c.ai_score?.total_score)}</b>],
        [t('hr.candidate_list.skills'), c => number(breakdown(c).skills_score)],
        [t('hr.candidate_list.semantic'), c => c.semantic_missing ? t('contact.compare.not_scored') : number(breakdown(c).nlp_score)],
        [t('hr.candidate_list.experience'), c => <>{number(breakdown(c).experience_score)} ({t('contact.compare.years', { count: info(c).years_of_experience || 0 })})</>],
        [t('hr.candidate_list.education'), c => <>{number(breakdown(c).education_score)}{info(c).education_level ? ` (${info(c).education_level})` : ''}</>],
        [t('contact.compare.warning'), c => hasRiskWarning(info(c), breakdown(c)) ? getPenaltyReasons(info(c), breakdown(c), c.ai_score) : t('contact.compare.none')],
        [t('contact.compare.status'), c => t(`common.application_status.${c.status || 'new'}`)],
    ];
    const cell = 'border-t border-border px-3 py-2 align-top';

    return (
        <Dialog title={t('contact.compare.title')} onClose={onClose} wide>
            <div className="overflow-x-auto">
                <table className="w-full min-w-140 text-left text-sm">
                    <thead>
                        <tr>
                            <th className="w-40 px-3 py-2" />
                            {candidates.map(c => <th key={c.id} className="px-3 py-2 font-semibold">{c.candidate_name || c.cv_snapshot?.display_name}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map(([label, value]) => (
                            <tr key={label}>
                                <th className={`${cell} font-normal text-text-muted`}>{label}</th>
                                {candidates.map(c => <td key={c.id} className={cell}>{value(c)}</td>)}
                            </tr>
                        ))}
                        {skills.map(skill => (
                            <tr key={skill}>
                                <th className={`${cell} font-normal text-text-muted`}>{skill}</th>
                                {candidates.map(c => {
                                    const matched = (c.ai_score?.skill_details || []).some((d: any) => d.skill === skill && d.matched);
                                    return (
                                        <td key={c.id} className={cell}>
                                            <span className={`inline-flex items-center gap-1 ${matched ? '' : 'text-text-muted'}`}>
                                                {matched ? <Check className="h-4 w-4 text-success-600 dark:text-success-400" /> : <X className="h-4 w-4" />}
                                                {t(matched ? 'contact.compare.has' : 'contact.compare.missing')}
                                            </span>
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Dialog>
    );
}
