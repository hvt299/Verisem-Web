'use client';

import Panel from '@/components/ui/Panel';
import { useTranslation } from '@/store/useLanguageStore';

/** What is planned, kept apart from the plans on sale: nothing here can be bought and no date is promised. */
const ITEMS = { hr: ['calendar', 'invoice', 'crosspost'], applicant: ['priority', 'invoice'] };

export default function ComingSoon({ target }: { target: 'hr' | 'applicant' }) {
    const { t } = useTranslation();
    return (
        <Panel flush title={t('billing.soon.title')} hint={t('billing.soon.hint')} action={<span className="rounded bg-surface-sunken px-2 py-0.5 text-xs font-semibold text-text-muted">{t('billing.soon.status')}</span>}>
            <dl className="divide-y divide-border">
                {ITEMS[target].map(key => (
                    <div key={key} className="grid gap-1 px-5 py-4 text-sm md:grid-cols-[16rem_1fr] md:gap-6">
                        <dt className="font-semibold text-text">{t(`billing.soon.${key}`)}</dt>
                        <dd className="max-w-prose leading-relaxed text-text-muted">{t(`billing.soon.${key}_desc`)}</dd>
                    </div>
                ))}
            </dl>
        </Panel>
    );
}
