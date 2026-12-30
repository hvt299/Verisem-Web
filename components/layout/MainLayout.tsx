'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import NotificationToast from '@/components/shared/NotificationToast';
import { useAuthStore } from '@/store/useAuthStore';
import BrandLogo from '@/components/ui/BrandLogo';
import { useTranslation } from '@/store/useLanguageStore';

export default function MainLayout({ children }: { children: React.ReactNode }) {
    const { loading } = useAuthStore();
    const { t } = useTranslation();
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    if (loading) {
        return (
            <div className="flex h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-900">
                <div className="relative flex flex-col items-center">
                    <BrandLogo size={36} />
                    <div className="mt-6 h-1 w-32 overflow-hidden rounded-xs bg-surface-sunken" aria-hidden="true">
                        <div className="h-full w-1/3 bg-primary animate-loading-bar" />
                    </div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-2 animate-pulse">
                        {t('common.ui.checking_session')}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
            <Sidebar
                isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed}
                isMobileOpen={isMobileOpen} setIsMobileOpen={setIsMobileOpen}
            />
            <div className="flex-1 flex flex-col h-full overflow-hidden">
                <Header setIsMobileOpen={setIsMobileOpen} />
                <main className="flex-1 p-4 md:p-8 overflow-y-auto overflow-x-hidden">
                    {children}
                </main>
            </div>
            <NotificationToast />
        </div>
    );
}