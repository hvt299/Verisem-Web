'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from 'next-themes';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';
import LanguageSwitcher from '@/components/shared/LanguageSwitcher';
import BrandLogo from '@/components/ui/BrandLogo';

export default function AuthLogo() {
    const { theme, setTheme } = useTheme();
    const { t } = useTranslation();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <header className="absolute inset-x-0 top-0 z-50">
            <div className="flex items-center justify-between px-4 py-4 sm:px-8 sm:py-5">
                {/* Logo + Tên bộ nhận diện website */}
                <Link
                    href={ROUTES.HOME}
                    className="group relative z-50 flex items-center gap-2"
                    title={t('common.header.home', undefined, 'Trang chủ Verisem')}
                >
                    <BrandLogo />
                </Link>

                {/* Cụm điều khiển: Dark/Light Mode & Ngôn ngữ */}
                <div className="relative z-50 flex items-center gap-1 md:gap-2">
                    <LanguageSwitcher />

                    {/* Chuyển đổi Dark / Light Theme */}
                    {mounted && (
                        <button
                            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-blue-400 cursor-pointer"
                            aria-label={t('common.header.toggle_theme', undefined, 'Chuyển đổi giao diện')}
                            title={theme === 'dark' ? t('common.header.switch_to_light', undefined, 'Chuyển sang chế độ Sáng') : t('common.header.switch_to_dark', undefined, 'Chuyển sang chế độ Tối')}
                        >
                            {theme === 'dark' ? (
                                <Sun className="h-4.5 w-4.5" />
                            ) : (
                                <Moon className="h-4.5 w-4.5" />
                            )}
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
}