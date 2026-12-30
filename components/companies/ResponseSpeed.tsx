'use client';

import { Clock } from 'lucide-react';
import { useTranslation } from '@/store/useLanguageStore';
import type { CompanyResponse } from '@/types/job';

/** How fast the company answers applicants. Nothing is shown until there is enough data. */
export default function ResponseSpeed({ value }: { value?: CompanyResponse | null }) {
    const { t } = useTranslation();
    if (!value) return null;
    return (
        <div className="flex items-start gap-3 text-sm text-text">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-text-muted" />
            <div>
                <p className="font-semibold">{t('contact.speed.answers', { days: value.typical_days })}</p>
                <p className="text-text-muted">{t('contact.speed.rate', { rate: value.response_rate })}</p>
            </div>
        </div>
    );
}
