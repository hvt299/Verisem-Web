import { useLanguageStore } from '@/store/useLanguageStore';

/**
 * Returns a copy of `item` whose `label` is read from the locale files each time it is accessed,
 * so option lists defined as module constants follow the UI language. `vi` is the fallback text.
 */
export function localized<T extends object>(item: T, key: string, vi: string): T & { readonly label: string } {
    return Object.defineProperty({ ...item }, 'label', {
        get: () => useLanguageStore.getState().t(key, undefined, vi),
        enumerable: true,
        configurable: true,
    }) as T & { readonly label: string };
}

/** Translate a key outside React components (toasts, helpers); `vi` is the fallback text. */
export const tr = (key: string, params?: Record<string, string | number>, vi?: string): string =>
    useLanguageStore.getState().t(key, params, vi);

/** BCP 47 locale for Intl/toLocale* formatting that matches the current UI language. */
export const currentLocale = (): string => (useLanguageStore.getState().language === 'EN' ? 'en-US' : 'vi-VN');
