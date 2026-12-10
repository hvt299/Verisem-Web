'use client';

import { useAuthStore } from '@/store/useAuthStore';
import { Lock, Sparkles, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { UserRole } from '@/types';
import { cn } from '@/utils/utils';
import { getTierBadgeConfig } from '@/utils/tier-colors';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';

interface ProFeatureLockProps {
    title?: string;
    description?: string;
    requiredTierName?: string;
    requiredTierLevel?: number;
}

export default function ProFeatureLock({
    title,
    description,
    requiredTierName = "PRO",
    requiredTierLevel = 2
}: ProFeatureLockProps) {
    const { user } = useAuthStore();
    const { t } = useTranslation();

    const isHR =
        user?.role === UserRole.HR_OWNER ||
        user?.role === UserRole.HR_MEMBER;

    const billingRoute = isHR
        ? ROUTES.HR_BILLING
        : ROUTES.APPLICANT_BILLING;

    const tierConfig = getTierBadgeConfig(requiredTierLevel);

    const isEnterprise = requiredTierLevel >= 3;

    const themeColors = {
        iconBg: isEnterprise
            ? "bg-warning-50 dark:bg-warning-500/10 border-warning-200 dark:border-warning-800"
            : "bg-primary-50 dark:bg-primary-900/30 border-primary-200 dark:border-primary-800",

        iconColor: isEnterprise
            ? "text-warning-500"
            : "text-primary-500",

        buttonStyle: isEnterprise
            ? "bg-warning-500 hover:bg-warning-600 text-white shadow-warning-500/25"
            : "bg-primary-600 hover:bg-primary-700 text-white shadow-primary-600/25",
    };

    return (
        <div className="absolute inset-0 z-5 flex flex-col items-center justify-center p-6 text-center backdrop-blur-sm bg-white/50 dark:bg-slate-900/60 rounded-3xl">
            <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-700 max-w-md w-full relative overflow-hidden animate-in zoom-in-95 duration-300">

                <div
                    className={cn(
                        "w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg border",
                        themeColors.iconBg
                    )}
                >
                    <Lock
                        className={cn(
                            "w-8 h-8",
                            themeColors.iconColor
                        )}
                    />
                </div>

                <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2 flex items-center justify-center gap-2">
                    {title ?? t('common.ui.pro_lock.title')}

                    <span
                        className={cn(
                            "ml-1.5 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider shadow-sm border",
                            tierConfig.bg,
                            tierConfig.text,
                            tierConfig.border
                        )}
                    >
                        {requiredTierName}
                    </span>
                </h3>

                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
                    {description ?? t('common.ui.pro_lock.description')}
                </p>

                <Link
                    href={billingRoute}
                    className={cn(
                        "w-full py-3.5 font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all",
                        themeColors.buttonStyle
                    )}
                >
                    <Sparkles className="w-4 h-4" />
                    {t('common.ui.pro_lock.button')}
                    <ArrowRight className="w-4 h-4" />
                </Link>

            </div>
        </div>
    );
}