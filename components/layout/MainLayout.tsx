'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import PolicyGate from '@/components/account/PolicyGate';
import ShortcutHost from '@/components/shortcuts/ShortcutHost';
import { useShortcut } from '@/hooks/useShortcut';
import NotificationToast from '@/components/shared/NotificationToast';
import { useAuthStore } from '@/store/useAuthStore';
import PageLoader from '@/components/ui/PageLoader';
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

    useShortcut('sidebar', () => setIsCollapsed(collapsed => !collapsed));

    if (!mounted) return null;

    if (loading) {
        return <PageLoader label={t('common.ui.checking_session')} />;
    }

    return (
        <div className="flex h-screen w-screen overflow-hidden bg-background transition-colors duration-300">
            <Sidebar
                isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed}
                isMobileOpen={isMobileOpen} setIsMobileOpen={setIsMobileOpen}
            />
            <div className="flex-1 flex flex-col h-full overflow-hidden">
                <Header setIsMobileOpen={setIsMobileOpen} />
                <main className="flex-1 p-4 md:p-8 overflow-y-auto overflow-x-hidden">
                    <PolicyGate />
                    {children}
                </main>
            </div>
            <NotificationToast />
            <ShortcutHost />
        </div>
    );
}