'use client';

import { useRouter } from 'next/navigation';
import { ChevronDown, CreditCard, History, Keyboard, LayoutDashboard, LogOut, MessageSquare, Settings, Sliders } from 'lucide-react';
import Menu from '@/components/ui/Menu';
import { ROUTES } from '@/constants/routes';
import { useSubscription } from '@/hooks/useSubscription';
import { currentLocale } from '@/lib/i18n-label';
import { useAuthStore } from '@/store/useAuthStore';
import { useShortcutStore } from '@/store/useShortcutStore';
import { useTranslation } from '@/store/useLanguageStore';
import { UserRole } from '@/types';
import { formatSubscriptionDate } from '@/utils/format';
import { getTierBadgeConfig } from '@/utils/tier-colors';
import { cn } from '@/utils/utils';

/** Account menu of both headers. `inApp` lists the pages of the role; outside the app it leads back in. */
export default function UserMenu({ inApp }: { inApp: boolean }) {
    const { t } = useTranslation();
    const router = useRouter();
    const { user, logout } = useAuthStore();
    const { openPanel, singleKeys } = useShortcutStore();
    const { data: subscriptionRes } = useSubscription();
    const plan = subscriptionRes?.data;

    const role = user?.role || UserRole.APPLICANT;
    const isAdmin = role === UserRole.ADMIN;
    const isApplicant = role === UserRole.APPLICANT;
    const roleName = t(`common.roles.${isAdmin ? 'admin' : isApplicant ? 'applicant' : 'hr'}`);
    const profileRoute = isAdmin ? ROUTES.ADMIN_SETTINGS : isApplicant ? ROUTES.APPLICANT_PROFILE : ROUTES.HR_SETTINGS;
    const homeRoute = isAdmin ? ROUTES.ADMIN_DASHBOARD : isApplicant ? ROUTES.APPLICANT_DASHBOARD : ROUTES.HR_DASHBOARD;
    const name = user?.full_name || 'User';
    const badge = getTierBadgeConfig(plan?.tier_level || 1);

    const facts = !isAdmin && plan ? [
        { label: t('common.header.user_menu.current_plan'), value: plan.current_plan || t('common.header.app.no_plan') },
        { label: t('common.header.user_menu.credits'), value: (plan.credits_remaining || 0).toLocaleString(currentLocale()) },
        { label: t('common.header.user_menu.expiry'), value: plan.period_end ? formatSubscriptionDate(plan.period_end) : t('common.header.app.no_expiry') },
    ] : [];

    return (
        <Menu
            label={t('common.header.user_menu.label')}
            className="w-80"
            header={
                <div className="border-b border-border px-4 py-3">
                    <p className="truncate text-sm font-semibold">{name}</p>
                    <p className="text-xs text-text-muted">{roleName}</p>
                    {facts.length > 0 && (
                        <dl className="mt-3 grid grid-cols-3 gap-3">
                            {facts.map(fact => (
                                <div key={fact.label} className="min-w-0">
                                    <dt className="text-[11px] font-medium text-text-muted">{fact.label}</dt>
                                    <dd className="mt-0.5 truncate text-xs font-semibold tabular-nums" title={fact.value}>{fact.value}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                </div>
            }
            groups={[
                inApp ? [
                    { label: t('common.header.app.account_settings'), icon: Settings, href: profileRoute },
                    !isAdmin && { label: t('common.header.app.billing'), icon: CreditCard, href: isApplicant ? ROUTES.APPLICANT_BILLING : ROUTES.HR_BILLING },
                    isAdmin && { label: t('common.header.app.system_settings'), icon: Sliders, href: ROUTES.ADMIN_SYSTEM_SETTINGS },
                    isAdmin && { label: t('common.header.app.audit_logs'), icon: History, href: ROUTES.ADMIN_AUDIT_LOGS },
                    isAdmin && { label: t('common.header.app.support'), icon: MessageSquare, href: ROUTES.ADMIN_SUPPORT_TICKETS },
                ] : [
                    { label: t('common.header.user_menu.enter_system'), icon: LayoutDashboard, href: homeRoute },
                    { label: t('common.header.user_menu.profile'), icon: Settings, href: profileRoute },
                ],
                [inApp && { label: t('search.shortcuts.title'), icon: Keyboard, onSelect: () => openPanel('help'), hint: singleKeys ? '?' : undefined }],
                [{ label: t('common.header.user_menu.logout'), icon: LogOut, onSelect: () => logout(router) }],
            ]}
            trigger={(props, open) => (
                <button type="button" {...props} aria-label={`${t('common.header.user_menu.label')}: ${name}`} className={cn('flex items-center gap-2 rounded-lg p-1 pr-2 transition-colors hover:bg-surface-sunken md:gap-3', open && 'bg-surface-sunken')}>
                    <img src={user?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1d47b0&color=fff&bold=true`} alt="" className="h-9 w-9 rounded-full border border-border object-cover" referrerPolicy="no-referrer" />
                    <span className="hidden flex-col items-start text-left md:flex">
                        <span className="max-w-[130px] truncate text-sm font-semibold leading-tight text-text" title={name}>{name}</span>
                        <span className="mt-0.5 flex items-center gap-1.5">
                            <span className="text-[11px] font-medium leading-tight text-text-muted">{roleName}</span>
                            {plan?.current_plan && !isAdmin && (
                                <span title={plan.current_plan} className={cn('max-w-28 truncate rounded-sm border px-1.5 py-0.5 text-[11px] font-semibold', badge.bg, badge.text, badge.border)}>
                                    {plan.current_plan.replace('HR ', '').replace('App ', '')}
                                </span>
                            )}
                        </span>
                    </span>
                    <ChevronDown className={cn('hidden h-4 w-4 text-text-muted transition-transform duration-200 md:block', open && 'rotate-180')} />
                </button>
            )}
        />
    );
}
