// Shared by server and client code (no 'use client'): the root layout reads the cookie on the server.
export type LanguageCode = 'VI' | 'EN';

export const LANGUAGE_COOKIE = 'NEXT_LOCALE';

/** Maps the NEXT_LOCALE cookie value ('vi' | 'en') to a LanguageCode. */
export const languageFromCookie = (value?: string | null): LanguageCode => (value?.toLowerCase() === 'en' ? 'EN' : 'VI');
