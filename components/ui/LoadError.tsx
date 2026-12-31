'use client';

import { useTranslation } from '@/store/useLanguageStore';
import { btnSecondary } from './Dialog';
import EmptyState from './EmptyState';

/** The content did not arrive: says so and offers to try again. Never an empty list or a row of zeros. */
export default function LoadError({ onRetry, compact, className }: { onRetry: () => void; compact?: boolean; className?: string }) {
    const { t } = useTranslation();
    return (
        <div role="alert" className={className}>
            <EmptyState
                art="search" compact={compact} title={t('common.ui.load_error')} description={t('common.ui.load_error_hint')}
                action={<button type="button" onClick={onRetry} className={btnSecondary}>{t('common.ui.retry')}</button>}
            />
        </div>
    );
}
