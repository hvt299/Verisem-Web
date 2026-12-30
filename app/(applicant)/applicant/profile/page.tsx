'use client';

import JobPreferencesForm from '@/components/contact/JobPreferencesForm';
import ProfileForm from '@/components/shared/ProfileForm';
import Link from 'next/link';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';

export default function ProfilePage() {
    const { t } = useTranslation();
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div>
                    <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">{t('applicant.profile.title')}</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t('applicant.profile.subtitle')}</p>
                </div>
            </div>

            <ProfileForm />
            <JobPreferencesForm />
            <p className="text-sm text-text-muted">{t('contact.account.moved')} <Link href={ROUTES.APPLICANT_ACCOUNT} className="font-semibold text-primary-600 hover:underline">{t('contact.account.title')}</Link></p>
        </div>
    );
}