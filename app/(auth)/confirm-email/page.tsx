'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import AuthShell from '@/components/auth/AuthShell';
import { btnPrimary } from '@/components/ui/Dialog';
import { ROUTES } from '@/constants/routes';
import { authService } from '@/features/auth/auth.service';
import { useTranslation } from '@/store/useLanguageStore';
import { apiError } from '@/utils/download';

/** Opened from the new mailbox. Changes nothing until the button is pressed: mail scanners open links. */
function ConfirmEmail() {
    const { t } = useTranslation();
    const token = useSearchParams().get('token') || '';
    const [state, setState] = useState<{ done: boolean; text: string } | null>(null);
    const [isBusy, setIsBusy] = useState(false);

    const confirm = async () => {
        setIsBusy(true);
        try {
            setState({ done: true, text: (await authService.confirmEmailChange(token)).message });
        } catch (e) {
            setState({ done: false, text: apiError(e, t('contact.account.confirm_error')) });
        } finally {
            setIsBusy(false);
        }
    };

    return (
        <>
            <h1 className="text-2xl font-semibold text-text">{t(state?.done ? 'contact.account.confirm_done' : 'contact.account.confirm_title')}</h1>
            <p role="status" className="mt-2 text-sm text-text-muted">{state?.text || t(token ? 'contact.account.confirm_hint' : 'contact.account.confirm_no_token')}</p>
            <div className="mt-6">
                {state?.done
                    // A full load: the session kept in the browser belongs to the old address.
                    ? <button type="button" className={btnPrimary} onClick={() => { window.location.href = ROUTES.LOGIN; }}>{t('contact.account.confirm_login')}</button>
                    : token && <button type="button" className={btnPrimary} disabled={isBusy} onClick={confirm}>{isBusy && <Loader2 className="h-4 w-4 animate-spin" />} {t('contact.account.confirm')}</button>}
            </div>
        </>
    );
}

export default function ConfirmEmailPage() {
    return <AuthShell variant="login"><Suspense fallback={null}><ConfirmEmail /></Suspense></AuthShell>;
}
