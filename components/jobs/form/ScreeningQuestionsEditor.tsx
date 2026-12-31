'use client';

import { Plus, Trash2 } from 'lucide-react';
import { ScreeningQuestion } from '@/types';
import { btnSmall, inputClass } from '@/components/ui/Dialog';
import { useTranslation } from '@/store/useLanguageStore';

const MAX_QUESTIONS = 5; // MAX_SCREENING_QUESTIONS of the backend

/** Up to five questions the applicant answers when applying. */
export default function ScreeningQuestionsEditor({ questions, onChange }: { questions: ScreeningQuestion[]; onChange: (questions: ScreeningQuestion[]) => void }) {
    const { t } = useTranslation();
    const update = (index: number, change: Partial<ScreeningQuestion>) =>
        onChange(questions.map((q, i) => i === index ? { ...q, ...change } : q));

    return (
        <section className="rounded-lg border border-border bg-surface p-5 text-text">
            <h3 className="text-sm font-semibold">{t('contact.questions.title')}</h3>
            <p className="mt-1 text-xs text-text-muted">{t('contact.questions.hint')}</p>

            <ol className="mt-4 space-y-3">
                {questions.map((q, i) => (
                    <li key={i} className="rounded-lg border border-border p-3">
                        <div className="flex items-start gap-2">
                            <input
                                value={q.question}
                                maxLength={200}
                                onChange={e => update(i, { question: e.target.value })}
                                aria-label={t('contact.questions.number', { n: i + 1 })}
                                placeholder={t('contact.questions.placeholder')}
                                className={inputClass}
                            />
                            <button type="button" onClick={() => onChange(questions.filter((_, x) => x !== i))} aria-label={t('contact.questions.remove', { n: i + 1 })} className="shrink-0 rounded-lg p-2.5 text-text-muted hover:bg-surface-hover hover:text-text">
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                            <select value={q.kind} onChange={e => update(i, { kind: e.target.value as ScreeningQuestion['kind'] })} aria-label={t('contact.questions.kind')} className="rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-text outline-none focus:border-primary-500">
                                <option value="text">{t('contact.questions.kind_text')}</option>
                                <option value="yes_no">{t('contact.questions.kind_yes_no')}</option>
                            </select>
                            <label className="flex cursor-pointer items-center gap-2">
                                <input type="checkbox" checked={q.required} onChange={e => update(i, { required: e.target.checked })} className="h-4 w-4 accent-primary-600" />
                                {t('contact.questions.required')}
                            </label>
                        </div>
                    </li>
                ))}
            </ol>

            {questions.length < MAX_QUESTIONS && (
                <button type="button" onClick={() => onChange([...questions, { question: '', kind: 'text', required: true }])} className={`${btnSmall} mt-3`}>
                    <Plus className="h-3.5 w-3.5" /> {t('contact.questions.add')}
                </button>
            )}
        </section>
    );
}
