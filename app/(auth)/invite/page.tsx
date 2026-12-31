'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthShell from '@/components/auth/AuthShell';
import { btnPrimary, btnSecondary } from '@/components/ui/Dialog';
import { companyService, InvitationPreview } from '@/features/company/company.service';
import { ROUTES } from '@/constants/routes';
import { clearServerSession } from '@/lib/auth-utils';
import { keepInvite } from '@/lib/pending-invite';
import { useTranslation } from '@/store/useLanguageStore';

/** Invitation to join a company's recruitment team. Nothing changes until the person accepts. */
function Invitation() {
    const { t } = useTranslation();
    const router = useRouter();
    const token = useSearchParams().get('token') || '';
    const [invitation, setInvitation] = useState<InvitationPreview | null>(null);
    const [error, setError] = useState('');
    const [isBusy, setIsBusy] = useState(false);

    useEffect(() => {
        companyService.previewInvitation(token).then(result => {
            if (result.state === 'register') router.replace(`${ROUTES.REGISTER}?invite=${encodeURIComponent(token)}`);
            else setInvitation(result);
        }).catch(e => setError(e.response?.data?.detail || t('auth.invite.load_error')));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    const accept = async () => {
        setIsBusy(true);
        try {
            await companyService.acceptInvitation(token);
            // A full load, not router.push: the session, the menu and the cached data all change role.
            window.location.href = ROUTES.HR_DASHBOARD;
        } catch (e: any) {
            toast.error(e.response?.data?.detail || t('auth.invite.accept_error'));
            setIsBusy(false);
        }
    };

    const signIn = async (signOutFirst: boolean) => {
        setIsBusy(true);
        if (signOutFirst) {
            await clearServerSession();
            window.location.reload(); // the invitation then leads to the right form
            return;
        }
        keepInvite(token);
        router.push(ROUTES.LOGIN);
    };

    if (error) return (
        <>
            <h1 className="text-2xl font-semibold text-text">{t('auth.invite.invalid_title')}</h1>
            <p className="mt-2 text-sm text-text-muted">{error}</p>
            <div className="mt-6"><button type="button" className={btnSecondary} onClick={() => router.push(ROUTES.HOME)}>{t('auth.invite.home')}</button></div>
        </>
    );
    if (!invitation) return <p className="flex items-center gap-2 text-sm text-text-muted"><Loader2 className="h-4 w-4 animate-spin" />{t('auth.invite.loading')}</p>;

    const { state, email, company_name: company } = invitation;
    return (
        <>
            <h1 className="text-2xl font-semibold text-text">{t('auth.invite.title', { company })}</h1>
            <p className="mt-2 text-sm text-text-muted">{t('auth.invite.for_email', { email })}</p>

            {state === 'accept' && (
                <>
                    <div className="mt-6 rounded-lg border border-border bg-surface-hover p-4 text-sm text-text">
                        <p className="font-semibold">{t('auth.invite.change_title')}</p>
                        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-text-muted">
                            <li>{t('auth.invite.change_role')}</li>
                            <li>{t('auth.invite.change_applications')}</li>
                            <li>{t('auth.invite.change_leave')}</li>
                        </ul>
                    </div>
                    <div className="mt-6 flex flex-wrap gap-3">
                        <button type="button" className={btnPrimary} disabled={isBusy} onClick={accept}>{t('auth.invite.accept')}</button>
                        <button type="button" className={btnSecondary} disabled={isBusy} onClick={() => router.push(ROUTES.APPLICANT_DASHBOARD)}>{t('auth.invite.not_now')}</button>
                    </div>
                </>
            )}
            {state === 'login' && (
                <>
                    <p className="mt-6 text-sm text-text">{t('auth.invite.login_hint')}</p>
                    <div className="mt-6"><button type="button" className={btnPrimary} disabled={isBusy} onClick={() => signIn(false)}>{t('auth.invite.login')}</button></div>
                </>
            )}
            {state === 'wrong_account' && (
                <>
                    <p className="mt-6 text-sm text-text">{t('auth.invite.wrong_account')}</p>
                    <div className="mt-6"><button type="button" className={btnPrimary} disabled={isBusy} onClick={() => signIn(true)}>{t('auth.invite.logout')}</button></div>
                </>
            )}
            {state === 'blocked' && <p className="mt-6 text-sm text-text">{invitation.reason}</p>}
            {state === 'member' && (
                <>
                    <p className="mt-6 text-sm text-text">{t('auth.invite.member')}</p>
                    <div className="mt-6"><button type="button" className={btnPrimary} onClick={() => router.push(ROUTES.HR_DASHBOARD)}>{t('auth.invite.open_dashboard')}</button></div>
                </>
            )}
        </>
    );
}

export default function InvitePage() {
    return <AuthShell variant="login"><Suspense fallback={null}><Invitation /></Suspense></AuthShell>;
}
