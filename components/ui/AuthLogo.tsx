'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Sun, Moon, ChevronDown, Check, Globe } from 'lucide-react';
import { useTheme } from 'next-themes';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';
import BrandLogo from '@/components/ui/BrandLogo';

export const LANGUAGES = [
    {
        code: 'VI' as const,
        name: 'Tiếng Việt'
    },
    {
        code: 'EN' as const,
        name: 'English'
    },
];

export default function AuthLogo() {
    const { theme, setTheme } = useTheme();
    const { language, setLanguage, t } = useTranslation();
    const [mounted, setMounted] = useState(false);
    const [isLanguageOpen, setIsLanguageOpen] = useState(false);
    const languageRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            const target = event.target as Node;
            if (languageRef.current && !languageRef.current.contains(target)) {
                setIsLanguageOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const selectedLanguage = LANGUAGES.find((item) => item.code === language) || LANGUAGES[0];

    const handleLanguageChange = (code: 'VI' | 'EN') => {
        setLanguage(code);
        setIsLanguageOpen(false);
    };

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
                    {/* Chọn Ngôn ngữ */}
                    <div className="relative" ref={languageRef}>
                        <button
                            onClick={() => setIsLanguageOpen((prev) => !prev)}
                            className={cn(
                                'flex h-10 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-colors cursor-pointer',
                                isLanguageOpen
                                    ? 'bg-slate-100 text-blue-600 dark:bg-slate-800 dark:text-blue-400'
                                    : 'text-slate-600 hover:bg-slate-100 hover:text-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-blue-400'
                            )}
                            title={t('common.header.select_language', undefined, 'Chọn ngôn ngữ')}
                            aria-label={t('common.header.select_language', undefined, 'Chọn ngôn ngữ')}
                            aria-expanded={isLanguageOpen}
                        >
                            <Globe className="h-4 w-4" />
                            <span>{selectedLanguage.code}</span>
                            <ChevronDown className={cn('h-3 w-3 text-slate-500 dark:text-slate-400 transition-transform duration-200', isLanguageOpen && 'rotate-180')} />
                        </button>

                        {isLanguageOpen && (
                            <div className="absolute right-0 top-full mt-2 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl animate-in fade-in slide-in-from-top-2 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20 z-50">
                                {LANGUAGES.map((item) => {
                                    const isSelected = language === item.code;
                                    return (
                                        <button
                                            key={item.code}
                                            onClick={() => handleLanguageChange(item.code)}
                                            className={cn(
                                                'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition-colors cursor-pointer',
                                                isSelected
                                                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400'
                                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                                            )}
                                        >
                                            <span className="flex-1">{item.name}</span>
                                            {isSelected && <Check className="h-4 w-4 text-blue-600 dark:text-blue-400" />}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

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