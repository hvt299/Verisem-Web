'use client';

import { Fragment, Suspense, useEffect, useState } from 'react';
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import { GoogleOAuthProvider } from '@react-oauth/google';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { queryClient } from '@/lib/query-client';
import GlobalUrlListener from '@/components/shared/GlobalUrlListener';
import ApplyModalGate from '@/components/modals/ApplyModalGate';
import { Toaster, ToastBar, toast } from 'react-hot-toast';
import { X } from 'lucide-react';
import { initLanguage, LanguageCode, RequestLanguageContext, useLanguageStore } from '@/store/useLanguageStore';

export function Providers({ children, initialLanguage }: { children: React.ReactNode; initialLanguage: LanguageCode }) {
    // The server rendered the page in `initialLanguage` (NEXT_LOCALE cookie). Put the client store in the
    // same language before anything renders, so hydration matches. The initializer runs once, on mount.
    useState(() => {
        if (typeof window !== 'undefined') initLanguage(initialLanguage);
        return null;
    });
    const storeLanguage = useLanguageStore((state) => state.language);
    const language = typeof window === 'undefined' ? initialLanguage : storeLanguage;

    useEffect(() => {
        document.documentElement.lang = language.toLowerCase();
    }, [language]);

    return (
        <RequestLanguageContext.Provider value={initialLanguage}>
        <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ''}>
            <QueryClientProvider client={queryClient}>
                <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>

                    <Suspense fallback={null}>
                        <GlobalUrlListener />
                    </Suspense>

                    {/* Remount the UI when the language changes. With the React Compiler, translated text
                        (t(...), option labels, dates) is memoized against inputs that do not change with
                        the language, so a plain re-render would keep part of the page in the old language.
                        Query cache, theme and auth live outside this subtree and are kept. */}
                    <Fragment key={language}>
                        {children}

                        <ApplyModalGate />
                    </Fragment>

                    {/* Toaster tích hợp Nút X, giới hạn 1.5 giây và kéo giãn chiều rộng */}
                    <Toaster
                        position="bottom-right"
                        reverseOrder={false}
                        toastOptions={{
                            duration: 1500,
                            style: { maxWidth: '600px', minWidth: '350px' }
                        }}
                    >
                        {(t) => (
                            <ToastBar toast={t}>
                                {({ icon, message }) => (
                                    <>
                                        {icon}
                                        {message}
                                        {t.type !== 'loading' && (
                                            <button
                                                onClick={() => toast.dismiss(t.id)}
                                                className="p-1 ml-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors shrink-0"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        )}
                                    </>
                                )}
                            </ToastBar>
                        )}
                    </Toaster>

                </ThemeProvider>
                {/* <ReactQueryDevtools initialIsOpen={false} /> */}
            </QueryClientProvider>
        </GoogleOAuthProvider>
        </RequestLanguageContext.Provider>
    );
}