'use client';

import { Search, Sun, Moon, Menu } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { useShortcutStore } from '@/store/useShortcutStore';
import Kbd from '@/components/shortcuts/Kbd';
import NotificationBell from '@/components/shared/NotificationBell';
import LanguageSwitcher from '@/components/shared/LanguageSwitcher';
import UserMenu from './UserMenu';
import { useQueryClient } from '@tanstack/react-query';

interface HeaderProps {
    setIsMobileOpen: (val: boolean) => void;
}

export default function Header({ setIsMobileOpen }: HeaderProps) {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const { t } = useTranslation();

    const { isAuthenticated } = useAuthStore();
    const openPanel = useShortcutStore(s => s.openPanel);
    const queryClient = useQueryClient();

    useEffect(() => setMounted(true), []);

    useEffect(() => {
        if (isAuthenticated) {
            queryClient.invalidateQueries({
                queryKey: ['my-subscription'],
            });
        } else {
            queryClient.removeQueries({
                queryKey: ['my-subscription'],
            });
        }
    }, [isAuthenticated, queryClient]);

    return (
        <header className="sticky top-0 z-25 flex h-16 items-center justify-between border-b border-border bg-surface px-4 md:px-8">
            {/* LEFT */}
            <div className="flex items-center gap-4">
                {/* Mobile Menu */}
                <button onClick={() => setIsMobileOpen(true)} className="rounded-lg p-2.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-blue-400 md:hidden" aria-label={t('common.header.app.open_menu')}>
                    <Menu className="h-5 w-5" />
                </button>

                {/* Opens the quick search (Ctrl+K): a button that looks like the field it leads to. */}
                <button type="button" onClick={() => openPanel('search')} aria-label={t('search.title')} aria-keyshortcuts="Control+K Meta+K" className="flex h-10 items-center gap-2 rounded-lg px-2.5 text-text-muted transition-colors hover:bg-surface-sunken hover:text-text md:w-72 md:border md:border-border md:bg-background md:px-3 md:hover:border-border-hover md:hover:bg-surface">
                    <Search className="h-4.5 w-4.5 shrink-0 md:h-4 md:w-4" />
                    <span className="hidden flex-1 truncate text-left text-sm md:block">{t('search.button')}</span>
                    {mounted && <span className="hidden md:block"><Kbd shortcut={{ keys: ['k'], ctrl: true }} /></span>}
                </button>
            </div>

            {/* RIGHT */}
            <div className="flex items-center gap-1 md:gap-2">
                <LanguageSwitcher />

                {/* Theme */}
                {mounted && (
                    <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-blue-400" aria-label={t('common.header.toggle_theme')} title={t('common.header.toggle_theme')}>
                        {theme === 'dark' ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
                    </button>
                )}

                {/* Notification */}
                <NotificationBell />

                <div className="mx-2 hidden h-6 w-px bg-slate-200 dark:bg-slate-700 sm:block" />

                <UserMenu inApp />
            </div>
        </header>
    );
}