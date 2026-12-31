'use client';

import { useState } from 'react';
import Dialog, { btnPrimary, btnSecondary } from '@/components/ui/Dialog';
import type { NewCvVersion } from '@/features/candidate/useCandidate';
import { currentLocale } from '@/lib/i18n-label';
import { useTranslation } from '@/store/useLanguageStore';

/** "Replace with the newer CV?" for the people of an upload who were already in the pool. */
export default function NewVersionsDialog({ versions, onAnswer }: {
    versions: NewCvVersion[];
    onAnswer: (replaceIds: string[]) => Promise<void>;
}) {
    const { t } = useTranslation();
    const [chosen, setChosen] = useState<string[]>(versions.map(v => v.id));
    const [isSaving, setIsSaving] = useState(false);

    const answer = async (ids: string[]) => {
        setIsSaving(true);
        await onAnswer(ids);
    };

    return (
        <Dialog
            title={t('contact.pool.version_title')}
            subtitle={t('contact.pool.version_subtitle')}
            onClose={() => { if (!isSaving) answer([]); }}
            footer={<>
                <button type="button" className={btnSecondary} disabled={isSaving} onClick={() => answer([])}>{t('contact.pool.version_keep')}</button>
                <button type="button" className={btnPrimary} disabled={isSaving || chosen.length === 0} onClick={() => answer(chosen)}>
                    {t('contact.pool.version_replace', { count: chosen.length })}
                </button>
            </>}
        >
            <ul className="divide-y divide-border">
                {versions.map(v => (
                    <li key={v.id}>
                        <label className="flex cursor-pointer items-start gap-3 py-3">
                            <input
                                type="checkbox" className="mt-1 h-4 w-4 accent-primary-600" checked={chosen.includes(v.id)}
                                onChange={() => setChosen(prev => prev.includes(v.id) ? prev.filter(id => id !== v.id) : [...prev, v.id])}
                            />
                            <span className="min-w-0 text-sm">
                                <span className="block font-semibold text-text">{v.existing.full_name || v.newFile}</span>
                                <span className="block break-words text-text-muted">{t('contact.pool.version_new', { file: v.newFile })}</span>
                                <span className="block break-words text-text-muted">
                                    {t('contact.pool.version_old', {
                                        file: v.existing.filename || 'CV',
                                        date: v.existing.created_at ? new Date(v.existing.created_at).toLocaleDateString(currentLocale()) : '-',
                                    })}
                                </span>
                            </span>
                        </label>
                    </li>
                ))}
            </ul>
        </Dialog>
    );
}
