'use client';

import Image from 'next/image';
import { Check } from 'lucide-react';
import AuthLogo from '@/components/ui/AuthLogo';
import { useTranslation } from '@/store/useLanguageStore';
import { cn } from '@/utils/utils';

interface AuthShellProps {
    children: React.ReactNode;
    /** `register` gets a wider column for its two-column form. */
    variant?: 'login' | 'register';
}

/** Every account page: the form on the left, a photo with one line of evidence on the right (from 1024px). */
export default function AuthShell({ children, variant = 'login' }: AuthShellProps) {
    const { t } = useTranslation();
    const isRegister = variant === 'register';

    return (
        <div className={cn('min-h-screen bg-surface text-text lg:grid', isRegister ? 'lg:grid-cols-[1.35fr_1fr]' : 'lg:grid-cols-2')}>
            <div className="relative flex min-h-screen flex-col items-center px-4 pb-12 pt-28 sm:px-8">
                <AuthLogo />
                <div className={cn('animate-in fade-in slide-in-from-bottom-2 my-auto w-full', isRegister ? 'max-w-2xl' : 'max-w-sm')}>{children}</div>
            </div>

            <div className="sticky top-0 hidden h-screen p-3 lg:block">
                <div className="relative h-full overflow-hidden rounded-2xl">
                    <Image src="/images/interview.jpg" alt={t('landing.audience.recruiter_alt')} fill priority sizes="50vw" className="object-cover object-[60%_50%]" />
                    <div className="absolute inset-x-6 bottom-6 max-w-sm rounded-2xl bg-surface p-5 shadow-lg">
                        <p className="text-sm leading-6 text-text-muted"><span className="vs-mark vs-mark-draw" style={{ '--mark-delay': '0.5s' } as React.CSSProperties}>{t('landing.preview.line1')}</span> {t('landing.preview.filler1')}</p>
                        <p className="mt-3 flex items-center gap-2 text-sm font-medium text-text">
                            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-success-600 text-white"><Check className="h-2.5 w-2.5" strokeWidth={3.5} /></span>
                            {t('landing.preview.need1')}
                        </p>
                        <p className="mt-3 text-xs text-text-subtle">{t('landing.preview.caption')}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
