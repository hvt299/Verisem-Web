'use client';

import AccountData from '@/components/account/AccountData';
import AccountSecurity from '@/components/shared/AccountSecurity';
import { useTranslation } from '@/store/useLanguageStore';

export default function AccountPage() {
    const { t } = useTranslation();
    return (
        <div className="space-y-6 pb-8">
            <div>
                <h1 className="text-2xl font-semibold text-text">{t('contact.account.title')}</h1>
                <p className="mt-1 text-sm text-text-muted">{t('contact.account.subtitle')}</p>
            </div>
            <AccountData />
            <AccountSecurity />
        </div>
    );
}
