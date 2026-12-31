'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Download, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DataRights from '@/components/account/DataRights';
import { btnPrimary, btnSecondary, inputClass, labelClass } from '@/components/ui/Dialog';
import { applicationService } from '@/features/application/application.service';
import { authService } from '@/features/auth/auth.service';
import { useAuthStore } from '@/store/useAuthStore';
import { useTranslation } from '@/store/useLanguageStore';
import { UserRole } from '@/types';
import { apiError, downloadFile } from '@/utils/download';

const box = 'rounded-lg border border-border bg-surface p-6 text-text';
/** job_alerts is stored on the applicant's profile, the others in email_prefs. */
const APPLICANT_EMAILS = ['job_alerts', 'saved_jobs', 'job_changes', 'messages', 'interview_reminders'];
const HR_EMAILS = ['interview_reminders'];

function ChangeEmail({ email }: { email: string }) {
    const { t } = useTranslation();
    const [form, setForm] = useState({ email: '', password: '' });
    const [sent, setSent] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            setSent((await authService.changeEmail(form.email.trim(), form.password)).message);
            setForm({ email: '', password: '' });
        } catch (err) {
            toast.error(apiError(err, t('contact.account.email_error')));
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <section className={box}>
            <h2 className="text-lg font-semibold">{t('contact.account.email_title')}</h2>
            <p className="wrap-break-word mt-1 text-sm text-text-muted">{t('contact.account.email_now', { email })}</p>
            {sent && <p role="status" className="wrap-break-word mt-4 max-w-md rounded-lg border border-success-600 px-3 py-2 text-sm">{sent}</p>}
            <form onSubmit={submit} className="mt-4 max-w-md space-y-4">
                <div>
                    <label htmlFor="new-email" className={labelClass}>{t('contact.account.email_new')}</label>
                    <input id="new-email" type="email" required autoComplete="off" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className={inputClass} />
                </div>
                <div>
                    <label htmlFor="email-password" className={labelClass}>{t('contact.account.current')}</label>
                    <input id="email-password" type="password" required autoComplete="current-password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className={inputClass} />
                </div>
                <p className="text-xs text-text-muted">{t('contact.account.email_hint')}</p>
                <button type="submit" disabled={isSaving} className={btnPrimary}>{isSaving && <Loader2 className="h-4 w-4 animate-spin" />} {t('contact.account.email_send')}</button>
            </form>
        </section>
    );
}

function EmailChoices({ kinds }: { kinds: string[] }) {
    const { t } = useTranslation();
    const [choices, setChoices] = useState<Record<string, boolean> | null>(null);
    const [failed, setFailed] = useState(false);
    const [busy, setBusy] = useState<string | null>(null);

    useEffect(() => {
        applicationService.getMyProfile().then(p => setChoices({ ...p.email_prefs, job_alerts: !!p.job_alerts })).catch(() => setFailed(true));
    }, []);

    const change = async (kind: string, on: boolean) => {
        setBusy(kind);
        try {
            await applicationService.updateMyProfile(kind === 'job_alerts' ? { job_alerts: on } : { email_prefs: { [kind]: on } });
            setChoices(prev => ({ ...prev, [kind]: on }));
            toast.success(t(on ? 'contact.account.mail_on' : 'contact.account.mail_off'));
        } catch (e) {
            toast.error(apiError(e, t('contact.account.mail_error')));
        } finally {
            setBusy(null);
        }
    };

    return (
        <section className={box}>
            <h2 className="text-lg font-semibold">{t('contact.account.mail_title')}</h2>
            <p className="mt-1 max-w-prose text-sm text-text-muted">{t(kinds === HR_EMAILS ? 'contact.account.mail_hint_hr' : 'contact.account.mail_hint')}</p>
            {failed ? <p className="mt-4 text-sm text-text-muted">{t('contact.account.mail_load_error')}</p> : (
                <ul className="mt-4 divide-y divide-border border-y border-border">
                    {kinds.map(kind => (
                        <li key={kind}>
                            <label className="flex cursor-pointer items-start justify-between gap-4 py-3">
                                <span>
                                    <span className="block text-sm font-semibold">{kind === 'job_alerts' ? t('contact.alerts.title') : t(`contact.account.mail_${kind}`)}</span>
                                    <span className="block text-sm text-text-muted">{kind === 'job_alerts' ? t('contact.alerts.hint') : t(`contact.account.mail_${kind}_hint`)}</span>
                                </span>
                                <input type="checkbox" role="switch" checked={!!choices?.[kind]} disabled={!choices || busy === kind} onChange={e => change(kind, e.target.checked)}
                                    className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-primary-600" />
                            </label>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

function DownloadData({ isApplicant }: { isApplicant: boolean }) {
    const { t } = useTranslation();
    const [isBusy, setIsBusy] = useState(false);
    const download = async () => {
        setIsBusy(true);
        await downloadFile({ url: '/auth/me/data', timeout: 120_000 }, t('contact.account.data_error'));
        setIsBusy(false);
    };
    return (
        <section className={box}>
            <h2 className="text-lg font-semibold">{t('contact.account.data_title')}</h2>
            <p className="mt-1 max-w-prose text-sm text-text-muted">{t(isApplicant ? 'contact.account.data_applicant' : 'contact.account.data_hr')}</p>
            <button type="button" onClick={download} disabled={isBusy} className={`${btnSecondary} mt-4`}>
                {isBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} {t('contact.account.data_download')}
            </button>
        </section>
    );
}

/** Sign-in e-mail, which e-mails to receive, and a copy of one's own data. */
export default function AccountData() {
    const user = useAuthStore(s => s.user);
    if (!user) return null;
    const isApplicant = user.role === UserRole.APPLICANT;
    return (
        <div className="space-y-6">
            <ChangeEmail email={user.email} />
            <EmailChoices kinds={isApplicant ? APPLICANT_EMAILS : HR_EMAILS} />
            <DownloadData isApplicant={isApplicant} />
            {isApplicant && <DataRights />}
        </div>
    );
}
