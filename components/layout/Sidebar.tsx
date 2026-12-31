'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, X, ArrowRightLeft } from 'lucide-react';
import { useState } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { useHRViewStore } from "@/store/useHRViewStore";
import { UserRole } from "@/types";
import { cn } from "@/utils/utils";
import { ROUTES } from "@/constants/routes";
import { useTranslation } from '@/store/useLanguageStore';
import { FOOT_NAVIGATION, NAVIGATION, roleGroup, type NavItem } from '@/constants/navigation';
import BrandLogo from '@/components/ui/BrandLogo';

interface SidebarProps {
    isCollapsed: boolean;
    setIsCollapsed: (val: boolean) => void;
    isMobileOpen: boolean;
    setIsMobileOpen: (val: boolean) => void;
}

export default function Sidebar({
    isCollapsed,
    setIsCollapsed,
    isMobileOpen,
    setIsMobileOpen
}: SidebarProps) {
    const pathname = usePathname();
    const { user } = useAuthStore();

    const role = user?.role || UserRole.APPLICANT;
    const isAdmin = role === UserRole.ADMIN;
    const isHrOwner = role === UserRole.HR_OWNER;

    const { hrViewMode, setHrViewMode } = useHRViewStore();
    const { t } = useTranslation();
    const [adminMenuGroup, setAdminMenuGroup] = useState<'MANAGEMENT' | 'SYSTEM'>('MANAGEMENT');

    const viewMode = isHrOwner ? hrViewMode : 'MEMBER';

    const handleToggleView = () => {
        if (!isHrOwner) return;
        setHrViewMode(viewMode === 'OWNER' ? 'MEMBER' : 'OWNER');
    };

    const nav = NAVIGATION[roleGroup(role)];
    const mainMenuItems = isAdmin && adminMenuGroup === 'SYSTEM' ? nav.more : nav.main;
    const advancedMenuItems = isAdmin ? [] : nav.more.filter(item => !item.ownerOnly || viewMode === 'OWNER');
    const bottomItems = [nav.settings, ...FOOT_NAVIGATION];

    const renderMenuBlock = (items: NavItem[]) => {
        return items.map((item) => {
            const isActive =
                pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

            const showText = !isCollapsed || isMobileOpen;

            const name = t(item.label);
            const tierLevel = item.tier || 0;

            const activeBgClass =
                tierLevel === 3
                    ? "bg-warning-50 dark:bg-warning-500/10 text-warning-600 dark:text-warning-500"
                    : "bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400";

            const iconActiveClass =
                tierLevel === 3
                    ? "text-warning-600 dark:text-warning-500"
                    : "text-primary-600 dark:text-primary-400";

            return (
                <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileOpen(false)}
                    title={!showText ? name : undefined}
                    className={cn("group relative flex items-center gap-3 rounded-lg text-sm transition-colors", !showText ? "justify-center p-2.5" : "px-3 py-2.5", isActive ? "font-semibold" : "font-medium", isActive ? activeBgClass : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-200")}
                >
                    <item.icon
                        className={cn("h-4.5 w-4.5 shrink-0 transition-colors", isActive ? iconActiveClass : "text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-300")}
                    />

                    {showText && (
                        <span className="flex-1 whitespace-nowrap">
                            {name}
                        </span>
                    )}

                </Link>
            );
        });
    };

    return (
        <>
            {isMobileOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-900/40 transition-opacity dark:bg-slate-950/50 md:hidden"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}

            <aside
                className={cn("fixed left-0 top-0 z-50 flex h-full shrink-0 flex-col border-r transition-[width,transform] duration-300 md:relative", "border-border bg-surface", isCollapsed ? "w-20" : "w-64", isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0")}
            >
                <div
                    className="flex h-16 shrink-0 items-center justify-between border-b border-border px-5"
                >
                    <Link
                        href={
                            isAdmin
                                ? ROUTES.ADMIN_DASHBOARD
                                : role === UserRole.APPLICANT
                                    ? ROUTES.APPLICANT_DASHBOARD
                                    : ROUTES.HR_DASHBOARD
                        }
                        className="flex items-center gap-2 rounded-md"
                        aria-label={isAdmin ? `Verisem, ${t('common.sidebar.admin_tag')}` : 'Verisem'}
                    >
                        <BrandLogo markOnly={isCollapsed && !isMobileOpen} />
                        {isAdmin && (!isCollapsed || isMobileOpen) && (
                            <span className="whitespace-nowrap rounded border border-border bg-surface-sunken px-1.5 py-0.5 text-[11px] font-semibold text-text-muted">{t('common.sidebar.admin_tag')}</span>
                        )}
                    </Link>

                    <button
                        onClick={() => setIsMobileOpen(false)}
                        className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white md:hidden"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="absolute -right-3 top-5 z-50 hidden h-6 w-6 items-center justify-center rounded-full border border-border bg-surface text-text-muted transition-colors hover:border-border-hover hover:text-text md:flex"
                    aria-label={isCollapsed ? t('common.sidebar.expand') : t('common.sidebar.collapse')}
                    title={`${isCollapsed ? t('common.sidebar.expand') : t('common.sidebar.collapse')} ([)`}
                >
                    {isCollapsed
                        ? <ChevronRight className="h-4 w-4" />
                        : <ChevronLeft className="h-4 w-4" />
                    }
                </button>

                <nav className="scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-800 flex-1 overflow-x-hidden overflow-y-auto px-3 py-5">
                    {isHrOwner && (
                        <div className="mb-5">
                            {(!isCollapsed || isMobileOpen) ? (
                                <div className="relative flex items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700/70 dark:bg-slate-800/80">
                                    <div
                                        className={cn("absolute inset-y-1 w-[calc(50%-4px)] rounded-lg bg-white shadow-sm transition-all duration-300 ease-out dark:bg-slate-700", viewMode === 'OWNER' ? "left-1" : "left-[calc(50%+1px)]")}
                                    />

                                    <button
                                        onClick={() => setHrViewMode('OWNER')}
                                        className={cn("relative z-10 flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors duration-200", viewMode === 'OWNER' ? "text-primary-600 dark:text-primary-400" : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200")}
                                    >
                                        {t('common.sidebar.view.manage')}
                                    </button>

                                    <button
                                        onClick={() => setHrViewMode('MEMBER')}
                                        className={cn("relative z-10 flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors duration-200", viewMode === 'MEMBER' ? "text-primary-600 dark:text-primary-400" : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200")}
                                    >
                                        {t('common.sidebar.view.recruit')}
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={handleToggleView}
                                    title={t('common.sidebar.view.switch', { name: t(viewMode === 'OWNER' ? 'common.sidebar.view.recruit' : 'common.sidebar.view.manage') })}
                                    className="flex w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-100 p-3 text-primary-600 transition-all duration-200 hover:bg-slate-200 hover:shadow-md dark:border-slate-700/70 dark:bg-slate-800/80 dark:text-primary-400 dark:hover:bg-slate-700"
                                >
                                    <ArrowRightLeft className="h-5 w-5 transition-transform duration-300" />
                                </button>
                            )}
                        </div>
                    )}
                    {isAdmin && (
                        <div className="mb-5">
                            {(!isCollapsed || isMobileOpen) ? (
                                <div className="relative flex items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700/70 dark:bg-slate-800/80">
                                    <div
                                        className={cn("absolute inset-y-1 w-[calc(50%-4px)] rounded-lg bg-white shadow-sm transition-all duration-300 ease-out dark:bg-slate-700", adminMenuGroup === 'MANAGEMENT' ? "left-1" : "left-[calc(50%+1px)]")}
                                    />

                                    <button
                                        onClick={() => setAdminMenuGroup('MANAGEMENT')}
                                        className={cn("relative z-10 flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors duration-200", adminMenuGroup === 'MANAGEMENT' ? "text-primary-600 dark:text-primary-400" : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200")}
                                    >
                                        {t('common.sidebar.view.manage')}
                                    </button>

                                    <button
                                        onClick={() => setAdminMenuGroup('SYSTEM')}
                                        className={cn("relative z-10 flex-1 rounded-lg py-1.5 text-xs font-semibold transition-colors duration-200", adminMenuGroup === 'SYSTEM' ? "text-primary-600 dark:text-primary-400" : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200")}
                                    >
                                        {t('common.sidebar.view.system')}
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => setAdminMenuGroup(prev => prev === 'MANAGEMENT' ? 'SYSTEM' : 'MANAGEMENT')}
                                    title={t('common.sidebar.view.switch', { name: t(adminMenuGroup === 'MANAGEMENT' ? 'common.sidebar.view.system' : 'common.sidebar.view.manage') })}
                                    className="flex w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-100 p-3 text-primary-600 transition-all duration-200 hover:bg-slate-200 hover:shadow-md dark:border-slate-700/70 dark:bg-slate-800/80 dark:text-primary-400 dark:hover:bg-slate-700"
                                >
                                    <ArrowRightLeft className="h-5 w-5 transition-transform duration-300" />
                                </button>
                            )}
                        </div>
                    )}

                    <div className="mb-2 px-3">
                        {(!isCollapsed || isMobileOpen) && (
                            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                {isAdmin
                                    ? t('common.sidebar.workspace.admin')
                                    : role === UserRole.APPLICANT
                                        ? t('common.sidebar.workspace.applicant')
                                        : viewMode === 'OWNER'
                                            ? t('common.sidebar.workspace.owner')
                                            : t('common.sidebar.workspace.member')}
                            </p>
                        )}
                    </div>

                    <div className="space-y-0.5">
                        {renderMenuBlock(mainMenuItems)}
                    </div>

                    {advancedMenuItems.length > 0 && (
                        <div className="mb-2 mt-6">
                            {(!isCollapsed || isMobileOpen) ? (
                                <p className="px-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                    {t('common.sidebar.advanced')}
                                </p>
                            ) : (
                                <div className="my-4 h-px w-full bg-slate-200 dark:bg-slate-700/50" />
                            )}

                            <div className="mt-2 space-y-0.5">
                                {renderMenuBlock(advancedMenuItems)}
                            </div>
                        </div>
                    )}
                </nav>

                <div className="shrink-0 space-y-0.5 border-t border-border px-3 py-3">
                    {bottomItems.map((item) => {
                        const isActive = pathname === item.href;
                        const showText = !isCollapsed || isMobileOpen;
                        const name = t(item.label);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setIsMobileOpen(false)}
                                title={!showText ? name : undefined}
                                className={cn("group flex items-center gap-3 rounded-lg text-sm font-medium transition-colors", !showText ? "justify-center p-2.5" : "px-3 py-2.5", isActive ? "bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-200")}
                            >
                                <item.icon
                                    className={cn("h-4.5 w-4.5 shrink-0 transition-colors", isActive ? "text-primary-600 dark:text-primary-400" : "text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-300")}
                                />

                                {showText && (
                                    <span className="whitespace-nowrap">
                                        {name}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </div>
            </aside>
        </>
    );
}