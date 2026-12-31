'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { applicationService } from '@/features/application/application.service';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';
import { formatDate } from '@/utils/format';

/** How long the company keeps this application if the applicant is not hired, and the button to change it. */
export default function RetentionNote({ app, onChange }: { app: any; onChange: (patch: Record<string, unknown>) => void }) {
    const { t } = useTranslation();
    const [isSaving, setIsSaving] = useState(false);
    if (app.applicant_anonymized_at) return <p className="mt-3 text-sm text-text-muted">{t('contact.retention.gone', { date: formatDate(app.applicant_anonymized_at) })}</p>;
    if (!app.retention || app.status === 'hired') return null;
    const keep = !!app.retention.keep;

    const change = async () => {
        setIsSaving(true);
        try {
            const res = await applicationService.setRetention(app.id, !keep);
            onChange({ retention: { ...app.retention, keep: !keep }, anonymize_at: res.anonymize_at });
            toast.success(res.message);
        } catch (e) {
            toast.error(apiError(e, t('contact.retention.error')));
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <p className="mt-3 text-sm text-text-muted">
            {app.anonymize_at ? t('contact.retention.until', { date: formatDate(app.anonymize_at) }) : t(keep ? 'contact.retention.long' : 'contact.retention.short')}{' '}
            <button type="button" onClick={change} disabled={isSaving} className="font-semibold text-primary-600 dark:text-primary-400 hover:underline disabled:opacity-60">
                {t(keep ? 'contact.retention.make_short' : 'contact.retention.make_long')}
            </button>
        </p>
    );
}
