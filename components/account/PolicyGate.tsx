'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import ConsentCheckboxes, { hasRequiredConsent, NO_CONSENT } from '@/components/auth/ConsentCheckboxes';
import Dialog, { btnPrimary, btnSecondary, btnSmall } from '@/components/ui/Dialog';
import { ROUTES } from '@/constants/routes';
import { authService } from '@/features/auth/auth.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { UserRole } from '@/types';
import { apiError } from '@/utils/download';
import { formatDate } from '@/utils/format';

/** Above every page of a signed-in user: consent after a policy change, and what is switched off on the account. */
export default function PolicyGate() {
    const { t } = useTranslation();
    const { user, updateUser } = useAuthStore();
    const pathname = usePathname();
    const router = useRouter();
    const [ticked, setTicked] = useState(NO_CONSENT);
    const [isSaving, setIsSaving] = useState(false);
    if (!user) return null;

    const isApplicant = user.role === UserRole.APPLICANT;
    const account = isApplicant ? ROUTES.APPLICANT_ACCOUNT : ROUTES.HR_SETTINGS;
    const role = isApplicant ? UserRole.APPLICANT : UserRole.HR_MEMBER; // the marketing box is for sign-up only

    const accept = async () => {
        setIsSaving(true);
        try {
            toast.success((await authService.acceptPolicy(user.policy?.ask || [])).message);
            updateUser({ policy: null });
        } catch (e) {
            toast.error(apiError(e, t('contact.policy.error')));
        } finally {
            setIsSaving(false);
        }
    };
    const seen = () => {
        updateUser({ policy: null });
        authService.policySeen().catch(() => undefined); // shown again at the next sign-in
    };

    const bar = 'mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-surface px-4 py-3 text-sm text-text';
    return (
        <>
            {user.policy?.notice && (
                <div role="status" className={`${bar} border-border`}>
                    <p>{t('contact.policy.notice', { date: formatDate(user.policy.notice) })} <Link href={ROUTES.PRIVACY} target="_blank" className="font-semibold text-primary-600 dark:text-primary-400 hover:underline">{t('contact.policy.read')}</Link></p>
                    <button type="button" onClick={seen} className={btnSmall}>{t('contact.policy.seen')}</button>
                </div>
            )}
            {user.processing_stopped_at && pathname !== account && (
                <div role="status" className={`${bar} border-warning-500`}>
                    <p>{t('contact.rights.banner')}</p>
                    <Link href={account} className={btnSmall}>{t('contact.rights.banner_open')}</Link>
                </div>
            )}
            {user.company_closes_at && (
                <div role="status" className={`${bar} border-warning-500`}>
                    <p>{t('contact.leave.banner', { date: formatDate(user.company_closes_at) })}</p>
                </div>
            )}
            {/* The account page stays open: whoever does not agree can download or delete the data there. */}
            {user.policy?.ask && pathname !== account && (
                <Dialog
                    title={t('contact.policy.title')}
                    footer={<>
                        <button type="button" onClick={() => router.push(account)} disabled={isSaving} className={btnSecondary}>{t('contact.policy.refuse')}</button>
                        <button type="button" onClick={accept} disabled={isSaving || !hasRequiredConsent(ticked, role)} className={btnPrimary}>
                            {isSaving && <Loader2 className="h-4 w-4 animate-spin" />} {t('contact.policy.accept')}
                        </button>
                    </>}
                >
                    <p className="mb-4 text-sm text-text-muted">{t('contact.policy.hint')}</p>
                    <ConsentCheckboxes role={role} value={ticked} onChange={setTicked} />
                </Dialog>
            )}
        </>
    );
}
