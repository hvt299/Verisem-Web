'use client';

import JobPreferencesForm from '@/components/contact/JobPreferencesForm';
import ProfileForm from '@/components/shared/ProfileForm';
import Link from 'next/link';
import { ROUTES } from '@/constants/routes';
import { useTranslation } from '@/store/useLanguageStore';

export default function ProfilePage() {
    const { t } = useTranslation();
    return (
        <div className="space-y-6 animate-in fade-in pb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-text">{t('applicant.profile.title')}</h1>
                    <p className="mt-1 text-sm text-text-muted">{t('applicant.profile.subtitle')}</p>
                </div>
            </div>

            <ProfileForm />
            <JobPreferencesForm />
            <p className="text-sm text-text-muted">{t('contact.account.moved')} <Link href={ROUTES.APPLICANT_ACCOUNT} className="font-semibold text-primary-600 dark:text-primary-400 hover:underline">{t('contact.account.title')}</Link></p>
        </div>
    );
}