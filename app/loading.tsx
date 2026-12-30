'use client';

import { useTranslation } from '@/store/useLanguageStore';
import BrandLogo from '@/components/ui/BrandLogo';

export default function GlobalLoading() {
    const { t } = useTranslation();
    return (
        <div className="fixed inset-0 z-9999 flex flex-col items-center justify-center bg-slate-50/80 dark:bg-slate-950/80 transition-colors">
            <div className="relative flex flex-col items-center">
                <BrandLogo size={36} />
                <div className="mt-6 h-1 w-32 overflow-hidden rounded-xs bg-surface-sunken" aria-hidden="true">
                    <div className="h-full w-1/3 bg-primary animate-loading-bar" />
                </div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-2 animate-pulse">
                    {t('common.system.loading')}
                </p>
            </div>
        </div>
    );
}