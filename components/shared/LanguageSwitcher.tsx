'use client';

import { ChevronDown, Globe } from 'lucide-react';
import Menu from '@/components/ui/Menu';
import { useTranslation, type LanguageCode } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';

export const LANGUAGES: { code: LanguageCode; name: string }[] = [
    { code: 'VI', name: 'Tiếng Việt' },
    { code: 'EN', name: 'English' },
];

/** The only language menu: headers, footer, sign-in pages. */
export default function LanguageSwitcher() {
    const { language, setLanguage, t } = useTranslation();
    const label = t('common.header.select_language', undefined, 'Chọn ngôn ngữ');

    return (
        <Menu
            label={label}
            className="w-44"
            groups={[LANGUAGES.map(item => ({ label: item.name, checked: item.code === language, onSelect: () => setLanguage(item.code) }))]}
            trigger={(props, open) => (
                <button type="button" {...props} title={label} aria-label={`${label}: ${language}`} className={cn('flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors', open ? 'bg-surface-sunken text-text' : 'text-text-muted hover:bg-surface-sunken hover:text-text')}>
                    <Globe className="h-4 w-4" />
                    <span>{language}</span>
                    <ChevronDown className={cn('h-3 w-3 transition-transform duration-200', open && 'rotate-180')} />
                </button>
            )}
        />
    );
}
