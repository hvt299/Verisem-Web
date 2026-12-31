'use client';

import PageLoader from '@/components/ui/PageLoader';
import { useTranslation } from '@/store/useLanguageStore';

export default function GlobalLoading() {
    const { t } = useTranslation();
    return <PageLoader label={t('common.system.loading')} />;
}
