'use client';

import { createContext, useContext } from 'react';
import { create } from 'zustand';
import { LANGUAGE_COOKIE, type LanguageCode } from '@/lib/language';

import viCommon from '../locales/vi/common.json';
import enCommon from '../locales/en/common.json';
import viLanding from '../locales/vi/landing.json';
import enLanding from '../locales/en/landing.json';
import viJobs from '../locales/vi/jobs.json';
import enJobs from '../locales/en/jobs.json';
import viCompanies from '../locales/vi/companies.json';
import enCompanies from '../locales/en/companies.json';
import viAuth from '../locales/vi/auth.json';
import enAuth from '../locales/en/auth.json';
import viDashboard from '../locales/vi/dashboard.json';
import enDashboard from '../locales/en/dashboard.json';
import viPublicPages from '../locales/vi/public_pages.json';
import enPublicPages from '../locales/en/public_pages.json';
import viApplicant from '../locales/vi/applicant.json';
import enApplicant from '../locales/en/applicant.json';
import viBilling from '../locales/vi/billing.json';
import enBilling from '../locales/en/billing.json';
import viHr from '../locales/vi/hr.json';
import enHr from '../locales/en/hr.json';
import viContact from '../locales/vi/contact.json';
import enContact from '../locales/en/contact.json';
import viSearch from '../locales/vi/search.json';
import enSearch from '../locales/en/search.json';
import viBlog from '../locales/vi/blog.json';
import enBlog from '../locales/en/blog.json';
import viPickers from '../locales/vi/pickers.json';
import enPickers from '../locales/en/pickers.json';

export type { LanguageCode };

const dictionaries: Record<LanguageCode, Record<string, any>> = {
    VI: {
        common: viCommon,
        landing: viLanding,
        jobs: viJobs,
        companies: viCompanies,
        auth: viAuth,
        dashboard: viDashboard,
        public_pages: viPublicPages,
        applicant: viApplicant,
        billing: viBilling,
        hr: viHr,
        contact: viContact,
        search: viSearch,
        blog: viBlog,
        pickers: viPickers,
    },
    EN: {
        common: enCommon,
        landing: enLanding,
        jobs: enJobs,
        companies: enCompanies,
        auth: enAuth,
        dashboard: enDashboard,
        public_pages: enPublicPages,
        applicant: enApplicant,
        billing: enBilling,
        hr: enHr,
        contact: enContact,
        search: enSearch,
        blog: enBlog,
        pickers: enPickers,
    },
};

type Translate = (path: string, params?: Record<string, string | number>, fallback?: string) => string;

interface LanguageState {
    language: LanguageCode;
    setLanguage: (lang: LanguageCode) => void;
    t: Translate;
}

const lookup = (lang: LanguageCode, keys: string[]): unknown => {
    let current: unknown = dictionaries[lang];
    for (const k of keys) {
        if (current && typeof current === 'object' && k in current) current = (current as Record<string, unknown>)[k];
        else return undefined;
    }
    return current;
};

/** Pure lookup: `lang` first, then Vietnamese, then `fallback` (or the key itself); `{name}` params are interpolated. */
export function translate(lang: LanguageCode, path: string, params?: Record<string, string | number>, fallback?: string): string {
    const keys = path.split('.');
    let current = lookup(lang, keys);
    if (current === undefined && lang !== 'VI') current = lookup('VI', keys);
    if (typeof current !== 'string') return fallback !== undefined ? fallback : path;
    if (!params) return current;
    return Object.entries(params).reduce(
        (acc, [paramKey, val]) => acc.replace(new RegExp(`\{${paramKey}\}`, 'g'), String(val)),
        current
    );
}

// One stable function per language: `t` changes identity exactly when the language changes,
// so React Compiler memoization (and hook dependency arrays) pick up the new language.
const translators: Record<LanguageCode, Translate> = {
    VI: (path, params, fallback) => translate('VI', path, params, fallback),
    EN: (path, params, fallback) => translate('EN', path, params, fallback),
};

/**
 * Language of the current request, provided by the root layout (read from the NEXT_LOCALE cookie).
 * The zustand store is a module singleton shared by all requests on the server, so server rendering
 * reads the language from this context instead of the store.
 */
export const RequestLanguageContext = createContext<LanguageCode | null>(null);

// Starts as 'VI' everywhere; on the client <Providers> sets it to the server's language before the first
// render, so the HTML from the server and the first client render match (no hydration error).
export const useLanguageStore = create<LanguageState>((set) => ({
    language: 'VI',

    setLanguage: (lang: LanguageCode) => {
        if (typeof window !== 'undefined') {
            try {
                localStorage.setItem('verisem_locale', lang);
                document.cookie = `${LANGUAGE_COOKIE}=${lang.toLowerCase()}; path=/; max-age=31536000; SameSite=Lax`;
            } catch (e) {
                console.warn('Could not persist language choice', e);
            }
        }
        set({ language: lang, t: translators[lang] });
    },

    t: translators.VI,
}));

/** Called once by <Providers> on the client, before anything else renders. */
export function initLanguage(lang: LanguageCode) {
    if (useLanguageStore.getState().language !== lang) {
        useLanguageStore.setState({ language: lang, t: translators[lang] });
    }
}

/**
 * Convenient React hook to consume language & translations
 */
export function useTranslation() {
    const requestLanguage = useContext(RequestLanguageContext);
    const storeLanguage = useLanguageStore((state) => state.language);
    const setLanguage = useLanguageStore((state) => state.setLanguage);
    const language = typeof window === 'undefined' && requestLanguage ? requestLanguage : storeLanguage;
    const t = translators[language];

    return {
        language,
        setLanguage,
        t,
        isVietnamese: language === 'VI',
        isEnglish: language === 'EN',
    };
}
